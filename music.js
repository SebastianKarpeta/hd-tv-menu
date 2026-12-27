// "Packet Goblins" from the landing page, over and over. The down button turns it off and on.
var MUSIC = (function () {
  var context = null, volume = null, label = document.querySelector('#music')
  var isOff = localStorage.getItem('hd-tv.music') === 'off'

  function show() { label.textContent = (isOff ? '♪ cisza' : '♪ Packet Goblins') + '  [▼]' }
  function start() {
    if (context) return
    context = new (window.AudioContext || window.webkitAudioContext)()
    volume = context.createGain()
    volume.gain.value = 0
    volume.connect(context.destination)
    var request = new XMLHttpRequest()
    request.open('GET', 'music.ogg')
    request.responseType = 'arraybuffer'
    request.onload = function () {
      context.decodeAudioData(request.response, function (sound) {
        var player = context.createBufferSource()
        player.buffer = sound
        player.loop = true
        player.connect(volume)
        player.start()
        refresh()
      }, function () { label.textContent = '♪ błąd muzyki' })
    }
    request.onerror = function () { label.textContent = '♪ błąd muzyki' }
    request.send()
  }
  function refresh() {
    if (!context) return
    if (isOff || document.hidden) { context.suspend(); return }
    context.resume()
    volume.gain.cancelScheduledValues(context.currentTime)
    volume.gain.setValueAtTime(volume.gain.value, context.currentTime)
    volume.gain.linearRampToValueAtTime(.4, context.currentTime + 1.5)
  }
  document.addEventListener('visibilitychange', refresh)
  // a browser may keep the sound off until the first button
  document.addEventListener('keydown', function () { if (context && context.state === 'suspended') refresh() })
  if (!isOff) start()
  show()
  return {
    toggle: function () {
      isOff = !isOff
      localStorage.setItem('hd-tv.music', isOff ? 'off' : 'on')
      if (!isOff) start()
      refresh()
      show()
    },
    fadeOut: function () {
      if (!context) return
      volume.gain.cancelScheduledValues(context.currentTime)
      volume.gain.setValueAtTime(volume.gain.value, context.currentTime)
      volume.gain.linearRampToValueAtTime(0, context.currentTime + .6)
    },
    fadeIn: refresh,
    state: function () { return context ? context.state + ' ' + volume.gain.value.toFixed(2) : 'none' }
  }
})()
