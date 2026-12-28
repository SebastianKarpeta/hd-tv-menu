// What is new in the streaming services in Poland, from TMDB. Writes news.json for the menu: { "netflix": [{ title, note, picture }] }.
// The keys are the commands of the doors in apps.js. Run by .github/workflows/news.yml with TMDB_KEY (either of the two keys from TMDB).
import { writeFileSync } from 'node:fs'

const SERVICES = { netflix: /^netflix$/i, 'hbo-max': /^(hbo )?max$/i, player: /^player$/i, disney: /^disney plus$/i, prime: /^amazon prime video$/i }
const DAYS = 150, COUNT = 4, CHECKED = 14
const OLD = 9 // a series with so many seasons is no news, it comes only when there is nothing else
const { TMDB_KEY: key, TMDB_URL: base = 'https://api.themoviedb.org/3' } = process.env, file = process.argv[2] ?? 'news.json'

async function ask(path, params = {}) {
  const url = new URL(base + path), headers = {}
  Object.entries({ language: 'pl-PL', ...params }).forEach(([name, value]) => url.searchParams.set(name, value))
  if (key.length > 40) headers.Authorization = `Bearer ${key}`
  else url.searchParams.set('api_key', key)
  const answer = await fetch(url, { headers, signal: AbortSignal.timeout(20_000) })
  if (!answer.ok) throw new Error(`TMDB ${path}: ${answer.status}`) // never the whole address, the key is in it
  return answer.json()
}
const day = ago => new Date(Date.now() - ago * 864e5).toISOString().slice(0, 10)
const card = (one, title, note) => ({ title, note, picture: `https://image.tmdb.org/t/p/w300${one.backdrop_path}` })

async function newsOf(kind, provider) {
  const isFilm = kind === 'movie', date = isFilm ? 'primary_release_date' : 'air_date'
  const { results } = await ask(`/discover/${kind}`, {
    watch_region: 'PL', with_watch_providers: provider, with_watch_monetization_types: 'flatrate|free|ads', sort_by: 'popularity.desc',
    include_adult: false, [`${date}.gte`]: day(isFilm ? DAYS : 45), [`${date}.lte`]: day(0), ...(!isFilm && { without_genres: '10763,10767' }), // no news and talk shows
  })
  // discover also finds what this service only rents, when another one has it in the subscription; the details tell them apart
  const all = await Promise.all(results.filter(one => one.backdrop_path).slice(0, CHECKED).map(async one => {
    const more = await ask(`/${kind}/${one.id}`, { append_to_response: 'watch/providers' }), offers = more['watch/providers']?.results?.PL ?? {}
    const isIncluded = ['flatrate', 'free', 'ads'].some(way => offers[way]?.some(offer => offer.provider_id === provider))
    return { one, isIncluded, season: more.last_episode_to_air?.season_number ?? 1 }
  }))
  const found = all.filter(({ isIncluded }) => isIncluded).sort((a, b) => (a.season >= OLD) - (b.season >= OLD)).slice(0, COUNT)
  if (isFilm) return found.map(({ one }) => card(one, one.title, `film · ${one.release_date.slice(0, 4)}`))
  return found.map(({ one, season }) =>
    card(one, one.name, season > 1 ? `serial · sezon ${season}` : one.first_air_date >= day(DAYS) ? 'nowy serial' : 'serial'))
}

if (!key) {
  console.log('::warning::There is no secret TMDB_KEY, the menu stays without news.')
  process.exit()
}
const lists = await Promise.all(['movie', 'tv'].map(kind => ask(`/watch/providers/${kind}`, { watch_region: 'PL' })))
const news = {}
await Promise.all(Object.entries(SERVICES).map(async ([command, name]) => {
  const [films, series] = await Promise.all(['movie', 'tv'].map((kind, i) => {
    const provider = lists[i].results.find(one => name.test(one.provider_name))
    return provider ? newsOf(kind, provider.provider_id) : []
  }))
  // a film and a series in turns
  const all = films.flatMap((film, i) => series[i] ? [film, series[i]] : [film]).concat(series.slice(films.length)).slice(0, COUNT)
  if (all.length) news[command] = all
  console.log(`${command}: ${all.map(one => one.title).join(', ') || (lists.some(list => list.results.some(one => name.test(one.provider_name))) ? 'nothing new' : 'unknown to TMDB')}`)
}))
if (!Object.keys(news).length) throw new Error('no news at all, the old file stays')
writeFileSync(file, JSON.stringify(news))
