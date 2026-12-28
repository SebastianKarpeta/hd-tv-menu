// Starts the menu. The installed app also updates itself: it keeps a newer version from GitHub for the next start.
(function () {
  var CDN = 'https://cdn.jsdelivr.net/gh/SebastianKarpeta/hd-tv-menu', FILES = ['menu.css', 'apps.js', 'music.js', 'menu.js']
  var SAVED = 'hd-tv.update', TRYING = 'hd-tv.trying'
  var isInstalled = typeof tizen !== 'undefined' && location.protocol === 'file:'
  var version = document.documentElement.getAttribute('data-version')

  function isNewer(one, other) {
    var a = one.split('.'), b = other.split('.')
    for (var i = 0; i < 3; i++) if (+a[i] !== +b[i]) return +a[i] > +b[i]
    return false
  }
  function add(tag, text) {
    var element = document.createElement(tag)
    element.textContent = text
    document.head.appendChild(element)
  }
  function startPacked() {
    FILES.slice(1).forEach(function (file) {
      var script = document.createElement('script')
      script.src = file + (location.protocol === 'https:' ? '?' + Date.now() : '') // GitHub Pages lets a browser keep old files for 10 minutes
      script.async = false
      document.body.appendChild(script)
    })
  }
  function getSaved() {
    try {
      var saved = JSON.parse(localStorage.getItem(SAVED))
      // still "trying" = it did not start the last time
      return saved && isNewer(saved.version, version) && localStorage.getItem(TRYING) !== saved.version ? saved : null
    } catch (error) { return null }
  }
  function get(address) {
    return fetch(address, { cache: 'no-store' }).then(function (answer) {
      if (!answer.ok) throw new Error(answer.status)
      return answer.text()
    })
  }
  function update() {
    get(CDN + '/package.json').then(function (text) {
      var next = JSON.parse(text).version
      if (!isNewer(next, version) || localStorage.getItem(TRYING) === next) return
      return Promise.all(FILES.map(function (file) { return get(CDN + '@' + next + '/' + file) })).then(function (texts) {
        localStorage.setItem(SAVED, JSON.stringify({ version: next, texts: texts }))
      })
    }).catch(function () { /* the next start tries again */ })
  }

  var saved = isInstalled ? getSaved() : null
  if (saved) {
    localStorage.setItem(TRYING, saved.version)
    add('style', saved.texts[0])
    saved.texts.slice(1).forEach(function (text) { add('script', text) })
    if (!window.MENU_READY) { location.reload(); return }
    localStorage.removeItem(TRYING)
    version = saved.version
  } else startPacked()
  if (isInstalled) setTimeout(update, 20000)

  // not in index.html: just after the TV starts there is no network yet and the menu would wait for the font
  var font = document.createElement('link')
  font.rel = 'stylesheet'
  font.href = 'https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&display=swap'
  document.head.appendChild(font)
})()
