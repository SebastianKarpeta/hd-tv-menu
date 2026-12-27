// The player: the songs of the landing page. Down = off and on, up = the next song.
window.MUSIC = (function () {
  var SONGS = ['Packet Goblins', 'Null Pointer Bridge', 'Kernel Panic', 'Logout at Dawn', 'Boot Sequence', 'Firewall Crawl', 'Secret Door', 'Coin Heist', 'Root Access', 'Stack Overflow Caverns']
  // the installed app may be older than this file and not have the songs, then they come from the net (@ = the version that changed them last)
  var PLACES = ['music/', 'https://cdn.jsdelivr.net/gh/SebastianKarpeta/hd-tv-menu@0.6.1/music/']
  var box = document.querySelector('#music'), audio = document.createElement('audio')
  var song = 0, place = 0, problem = '', fade = null
  var isOff = localStorage.getItem('hd-tv.music') === 'off'

  box.innerHTML = '<span class="bars"><i></i><i></i><i></i><i></i></span><b></b><small></small><span class="time"><i></i></span>'
  var title = box.querySelector('b'), hint = box.querySelector('small'), time = box.querySelector('.time i')

  function show() {
    title.textContent = SONGS[song]
    hint.textContent = problem || (isOff ? '\u25BC graj' : '\u25BC cisza   \u25B2 nast\u0119pny   ' + (song + 1) + '/' + SONGS.length)
    box.className = !isOff && !audio.paused && !problem ? 'plays' : ''
  }
  function load() {
    audio.src = PLACES[place] + SONGS[song].toLowerCase().replace(/ /g, '-') + '.mp3'
    play()
  }
  function play() {
    if (isOff || document.hidden) return
    var started = audio.play()
    if (started) started.then(function () { problem = ''; show() }, function (error) {
      if (error.name === 'NotAllowedError') problem = 'naci\u015Bnij przycisk'
      show()
    })
  }
  function setVolume(goal) {
    clearInterval(fade)
    fade = setInterval(function () {
      var next = audio.volume + (goal > audio.volume ? .1 : -.1)
      audio.volume = Math.max(0, Math.min(1, next))
      if (Math.abs(audio.volume - goal) < .06) { audio.volume = goal; clearInterval(fade) }
    }, 50)
  }
  function next() {
    song = (song + 1) % SONGS.length
    isOff = false
    localStorage.setItem('hd-tv.music', 'on')
    load()
    show()
  }
  audio.addEventListener('ended', next)
  audio.addEventListener('playing', function () { problem = ''; show() })
  audio.addEventListener('pause', show)
  audio.addEventListener('timeupdate', function () { time.style.width = (audio.duration ? audio.currentTime / audio.duration * 100 : 0) + '%' })
  audio.addEventListener('error', function () {
    if (place < PLACES.length - 1) { place++; load(); return }
    problem = 'brak muzyki (' + (audio.error ? audio.error.code : '?') + ')'
    show()
    setTimeout(load, 5000) // just after the TV starts there is no network yet
  })
  document.addEventListener('visibilitychange', function () { if (document.hidden) audio.pause(); else play() })
  document.addEventListener('keydown', function () { if (audio.paused) play() })
  load()
  show()

  return {
    next: next,
    toggle: function () {
      isOff = !isOff
      localStorage.setItem('hd-tv.music', isOff ? 'off' : 'on')
      if (isOff) audio.pause(); else play()
      show()
    },
    fadeOut: function () { setVolume(0) },
    fadeIn: function () { setVolume(1); play() },
    state: function () { return [audio.paused ? 'paused' : 'plays', audio.volume.toFixed(1), audio.currentTime.toFixed(1), audio.src.split('/').slice(-3).join('/')].join(' ') }
  }
})()
