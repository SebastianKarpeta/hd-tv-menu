// Records the song "Packet Goblins" of the landing page to music.ogg (needs ffmpeg): node tools/music.cjs
const { readFileSync, writeFileSync, unlinkSync } = require('node:fs'), { execFileSync } = require('node:child_process'), path = require('node:path')
const landing = path.resolve(__dirname, '../../landing'), out = path.join(__dirname, '../music.ogg'), raw = path.join(__dirname, 'music.raw')
const { chromium } = require(path.join(landing, 'node_modules/@playwright/test'))
const source = readFileSync(path.join(landing, 'js/main.js'), 'utf8')
const engine = source.slice(source.indexOf('function rng(a)'), source.indexOf('function load(i, at)'))
;(async () => {
  const browser = await chromium.launch(), page = await browser.newPage()
  const data = await page.evaluate(async engine => {
    const rate = 44100
    const play = new Function('rate', 'vol', `${engine}
      const index = TRACKS.findIndex(track => track.t === 'Packet Goblins'), song = SONGS[index]
      const context = new OfflineAudioContext(1, Math.ceil(song.dur * 2 * rate), rate)
      window.AudioContext = function () { return context }
      initAudio()
      P.cur = index
      P.song = song
      P.delay.delayTime.value = song.sd * 3
      for (let i = 0; i < song.steps.length * 2; i++) playStep(song.steps[i % song.steps.length], i * song.sd)
      return { context, length: Math.round(song.dur * rate) }`)
    const { context, length } = play(rate, () => .6)
    // the second time around, so the echo of the end is already in the beginning
    const sound = (await context.startRendering()).getChannelData(0).subarray(length, length * 2)
    let text = ''
    const bytes = new Uint8Array(Int16Array.from(sound, one => Math.max(-1, Math.min(1, one)) * 32767).buffer)
    for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768))
    return btoa(text)
  }, engine)
  await browser.close()
  writeFileSync(raw, Buffer.from(data, 'base64'))
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 's16le', '-ar', '44100', '-ac', '1', '-i', raw, '-c:a', 'libvorbis', '-q:a', '4', out])
  unlinkSync(raw)
})()
