// Records the songs of the landing page to music/*.mp3 (needs ffmpeg): node tools/music.cjs
const { readFileSync, writeFileSync, unlinkSync } = require('node:fs'), { execFileSync } = require('node:child_process'), path = require('node:path')
const landing = path.resolve(__dirname, '../../landing'), folder = path.join(__dirname, '../music')
const { chromium } = require(path.join(landing, 'node_modules/@playwright/test'))
const source = readFileSync(path.join(landing, 'js/main.js'), 'utf8')
const engine = source.slice(source.indexOf('function rng(a)'), source.indexOf('function load(i, at)'))
const record = async ([engine, index]) => {
  const rate = 44100
  const context = new Function('rate', 'vol', 'index', `${engine}
    if (!TRACKS[index]) return null
    const song = SONGS[index], context = new OfflineAudioContext(1, Math.ceil((song.dur + 1.5) * rate), rate)
    window.AudioContext = function () { return context }
    initAudio()
    P.cur = index
    P.song = song
    P.delay.delayTime.value = song.sd * 3
    let time = 0
    song.steps.forEach((step, i) => {
      playStep(step, time)
      time += song.sd * (i % 2 ? 1 - TRACKS[index].swing : 1 + TRACKS[index].swing)
    })
    context.title = TRACKS[index].t
    return context`)(rate, () => .6, index)
  if (!context) return null
  const sound = (await context.startRendering()).getChannelData(0)
  const bytes = new Uint8Array(Int16Array.from(sound, one => Math.max(-1, Math.min(1, one)) * 32767).buffer)
  let text = ''
  for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768))
  return { title: context.title, data: btoa(text) }
}
;(async () => {
  const browser = await chromium.launch(), page = await browser.newPage()
  for (let index = 0; ; index++) {
    const song = await page.evaluate(record, [engine, index])
    if (!song) break
    const name = song.title.toLowerCase().replace(/ /g, '-'), raw = path.join(folder, `${name}.raw`)
    writeFileSync(raw, Buffer.from(song.data, 'base64'))
    // quiet already in the file: a TV may not listen to the volume of a page
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 's16le', '-ar', '44100', '-ac', '1', '-i', raw, '-af', 'volume=0.1', '-b:a', '80k', path.join(folder, `${name}.mp3`)])
    unlinkSync(raw)
    console.log(name)
  }
  await browser.close()
})()
