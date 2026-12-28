// The menu: a dungeon wall with doors. Left and right choose, OK opens. The TV has Chromium 69: no ?. and no ??.
(function () {
  var VERSION = '0.7.0'
  var WALL = 212, PITCH = APPS.length > 7 ? 58 : 64, DOOR = PITCH - 14, TALL = 92, LEFT = (480 - APPS.length * PITCH) / 2
  var find = function (query) { return document.querySelector(query) }
  var g = find('#scene').getContext('2d'), tv = find('#tv'), say = find('#say'), line = find('#line'), flash = find('#flash')
  var chosen = 0, isOpening = false, wasHidden = false, turn = 0, problems = []
  var IS_PAGE = typeof tizen === 'undefined' // only a page in a browser, also in the browser of a TV: there is a pointer and no way to ask the system
  var middle = function (i) { return LEFT + PITCH * i + PITCH / 2 }
  var luck = function (a, b) { var n = Math.sin(a * 12.9 + b * 78.2) * 43758; return n - Math.floor(n) }

  APPS.forEach(function (app, i) {
    app.open = 0
    app.picture = new Image()
    app.picture.onerror = function () { // an older installed app does not have every hero
      app.picture.onerror = null
      app.picture.src = 'https://cdn.jsdelivr.net/gh/SebastianKarpeta/hd-tv-menu/heroes/' + app.hero + '.png'
    }
    app.picture.src = 'heroes/' + app.hero + '.png'
    var door = app.door = document.createElement('div')
    door.className = 'door'
    door.textContent = app.name
    door.style.left = (middle(i) * 4 - 128) + 'px'
    door.style.setProperty('--color', app.color)
    door.onclick = function () { if (i === chosen) open(); else choose(i) }
    if (IS_PAGE) door.onmouseenter = function () { if (i !== chosen) choose(i) }
    find('#doors').appendChild(door)
  })

  /* ---------- the picture, 480 x 270 ---------- */
  function box(x, y, width, height, color) {
    g.fillStyle = color
    g.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height))
  }
  var wall = document.createElement('canvas')
  wall.width = 480
  wall.height = 270
  ;(function drawWall() {
    var real = g
    g = wall.getContext('2d')
    box(0, 0, 480, 270, '#0c0b22')
    for (var row = 0; row * 12 < WALL; row++) for (var col = -1; col < 21; col++) {
      var x = col * 24 + (row % 2) * 12, chance = luck(col, row)
      box(x + 1, row * 12 + 1, 22, 10, chance > .8 ? '#1f1c52' : chance > .4 ? '#191748' : '#15133d')
      box(x + 1, row * 12 + 1, 22, 1, '#26226a')
      if (chance > .93) box(x + 4, row * 12 + 9, 9, 3, '#23514a') // moss
    }
    box(0, WALL, 480, 56, '#110f2e')
    for (var tile = 0; tile < 10; tile++) box(tile * 48 + 1, WALL + 1, 46, 14, tile % 2 ? '#211e58' : '#1c194c')
    box(0, WALL, 480, 1, '#3a358c')
    var shade = g.createLinearGradient(0, 0, 0, 90)
    shade.addColorStop(0, 'rgba(12,11,34,.92)')
    shade.addColorStop(1, 'rgba(12,11,34,0)')
    g.fillStyle = shade
    g.fillRect(0, 0, 480, 90)
    g = real
  })()

  function drawTorch(x, y, time, isBright) {
    box(x - 1, y, 3, 9, '#8a5a34')
    box(x - 2, y - 1, 5, 2, '#5b3a22')
    var glow = g.createRadialGradient(x, y - 4, 1, x, y - 4, isBright ? 38 : 20)
    glow.addColorStop(0, 'rgba(255,160,70,' + (isBright ? .38 : .2) + ')')
    glow.addColorStop(1, 'rgba(255,160,70,0)')
    g.fillStyle = glow
    g.fillRect(x - 40, y - 44, 80, 80)
    for (var i = 0; i < 5; i++) {
      var size = 5 - i, sway = Math.sin(time * 9 + i + x) * i * .4
      box(x + .5 - size / 2 + sway, y - 3 - i * 2, size, 3, i < 1 ? '#fff1b0' : i < 3 ? '#ffb13d' : '#ff6a3a')
    }
  }

  function drawDoor(app, i, time) {
    var x = middle(i) - DOOR / 2, top = WALL - TALL, isOn = i === chosen
    // stone frame with an arch
    box(x - 5, top + 8, DOOR + 10, TALL - 8, isOn ? '#6d67b8' : '#37327e')
    box(x, top - 5, DOOR, 14, isOn ? '#6d67b8' : '#37327e')
    box(x - 3, top, DOOR + 6, 9, isOn ? '#6d67b8' : '#37327e')
    var steps = [[8, 0], [4, 3], [0, 8]]
    g.save()
    g.beginPath()
    steps.forEach(function (step) { g.rect(x + step[0], top + step[1], DOOR - step[0] * 2, TALL - step[1]) })
    g.clip()
    box(x, top, DOOR, TALL, '#080716')
    if (app.open > 0) {
      g.globalAlpha = .75 * app.open
      box(x, top, DOOR, TALL, app.color)
      g.globalAlpha = .45 * app.open
      box(x + 8, top + 10, DOOR - 16, TALL, '#ffffff')
      g.globalAlpha = 1
      if (app.picture.complete && app.picture.width) {
        var width = app.picture.width / 4, height = app.picture.height / 4, hop = isOn ? Math.abs(Math.sin(time * 4)) * 2 : 0
        g.imageSmoothingEnabled = false
        g.drawImage(app.picture, Math.round(middle(i) - width / 2), Math.round(WALL - height - hop), width, height)
      }
    }
    // the door goes up like a castle gate
    var y = top - app.open * (TALL - 7)
    for (var plank = 0; plank < 6; plank++) box(x + plank * 8, y, 7, TALL, plank % 2 ? '#6b4326' : '#7b4e2d')
    box(x, y + 16, DOOR, 4, '#3b3a5c')
    box(x, y + 72, DOOR, 4, '#3b3a5c')
    box(x + DOOR / 2 - 7, y + 38, 14, 14, '#2a1a10')
    box(x + DOOR / 2 - 5, y + 40, 10, 10, app.color)
    box(x + DOOR / 2 - 5, y + 40, 10, 2, 'rgba(255,255,255,.5)')
    g.restore()
    if (app.open > 0) { // light on the floor
      g.globalAlpha = .4 * app.open
      for (var step = 0; step < 4; step++) box(x - step * 3, WALL + 1 + step * 3, DOOR + step * 6, 3, app.color)
      g.globalAlpha = 1
    }
  }

  function draw(time) {
    g.drawImage(wall, 0, 0)
    APPS.forEach(function (app, i) {
      var goal = i === chosen ? 1 : 0
      app.open += (goal - app.open) * .3
      if (Math.abs(goal - app.open) < .01) app.open = goal
      drawDoor(app, i, time)
    })
    for (var i = 0; i <= APPS.length; i++) drawTorch(LEFT + PITCH * i, WALL - 56, time + i, i === chosen || i === chosen + 1)
  }

  /* ---------- choosing ---------- */
  function talk() {
    var app = APPS[chosen], x = middle(chosen) * 4
    say.textContent = app.lines[turn % app.lines.length]
    say.style.left = '0'
    var half = say.offsetWidth / 2, place = Math.max(72 + half, Math.min(1848 - half, x))
    say.style.left = place + 'px'
    say.style.top = (416 - say.offsetHeight) + 'px'
    say.style.setProperty('--tail', (x - place + half) + 'px')
  }
  /* ---------- the news of the service, when the choice stays on its door for a moment ---------- */
  var NEWS_FROM = 'https://raw.githubusercontent.com/SebastianKarpeta/hd-tv-menu/news/news.json', NEWS_SAVED = 'hd-tv.news'
  var news = document.createElement('div'), allNews = {}, waiting = 0
  news.id = 'news' // made here: an older installed app does not have it in index.html
  tv.insertBefore(news, flash)
  try { allNews = JSON.parse(localStorage.getItem(NEWS_SAVED)) || {} } catch (error) { /* no news yet */ }
  function loadNews(tries) {
    fetch(NEWS_FROM).then(function (answer) {
      if (answer.status === 404) return // not made yet
      return answer.json().then(function (all) {
        allNews = all
        localStorage.setItem(NEWS_SAVED, JSON.stringify(all))
      })
    }).catch(function () { if (tries > 1) setTimeout(function () { loadNews(tries - 1) }, 15000) }) // just after the TV starts there is no network
  }
  function newsOf(app) {
    var list = allNews[app.command]
    return Array.isArray(list) ? list.slice(0, 4) : []
  }
  function showNews() {
    var app = APPS[chosen], list = newsOf(app)
    if (!list.length || isOpening) return
    news.textContent = ''
    list.forEach(function (item) {
      var card = document.createElement('div'), picture = document.createElement('i'), title = document.createElement('b'), note = document.createElement('small')
      picture.style.backgroundImage = 'url("' + encodeURI(item.picture) + '")'
      title.textContent = item.title
      note.textContent = item.note
      card.appendChild(picture)
      card.appendChild(title)
      card.appendChild(note)
      news.appendChild(card)
    })
    var x = middle(chosen) * 4, half = news.offsetWidth / 2, place = Math.max(72 + half, Math.min(1848 - half, x))
    news.style.left = (place - half) + 'px'
    news.style.setProperty('--tail', (x - place + half) + 'px')
    news.style.setProperty('--color', app.color)
    news.className = 'on'
    say.style.opacity = 0
  }
  function waitForNews() {
    clearTimeout(waiting)
    news.className = ''
    say.style.opacity = 1
    newsOf(APPS[chosen]).forEach(function (item) { new Image().src = item.picture })
    waiting = setTimeout(showNews, 1800)
  }
  function write(text) {
    line.textContent = '> ' + text
    line.appendChild(document.createElement('i'))
  }
  function choose(i) {
    if (isOpening) return
    APPS[chosen].door.className = 'door'
    chosen = (i + APPS.length) % APPS.length
    APPS[chosen].door.className = 'door on'
    turn++
    talk()
    waitForNews()
    write('open ' + APPS[chosen].command)
  }

  /* ---------- opening ---------- */
  var TIZENBREW = 'xvvl3S1bvH.TizenBrewStandalone'
  /** The TV opens apps when it is asked on its own port 8001. The installed app may not be allowed to read the answer. */
  function launchApp(id) {
    var address = 'http://127.0.0.1:8001/api/v2/applications/' + id
    fetch(address, { method: 'POST', mode: 'no-cors' })
      .then(function () { return new Promise(function (done) { setTimeout(done, 4000) }) })
      .then(function () {
        if (wasHidden) return true // the app has covered the menu
        return fetch(address).then(function (answer) { return answer.json() })
          .then(function (app) { return app.visible === true }) // the answer may be blocked, then it is an error too
      })
      .then(function (isOpen) { if (isOpen) close(); else throw new Error('TV: brak aplikacji') })
      .catch(function (error) { fail(error.message) })
  }
  /** The page: the browser stops a request in the background from https to the TV, but lets a form go there. The answer replaces the page. */
  function launchFromPage(id) {
    var form = document.createElement('form')
    form.method = 'POST'
    form.action = 'http://127.0.0.1:8001/api/v2/applications/' + id
    document.body.appendChild(form)
    form.submit()
    setTimeout(function () { if (!wasHidden) fail('przeglądarka TV nie wysłała polecenia') }, 5000)
  }
  /** The installed app: the system opens other apps by their full names. */
  function launchByName(app, name) {
    var isDone = false
    var useNumber = function (error) {
      if (isDone || wasHidden) return
      isDone = true
      if (error) problems.push(error.message || error.name)
      if (app.id) launchApp(app.id); else fail('TV')
    }
    try {
      tizen.application.launch(name, null, useNumber)
      setTimeout(useNumber, 4000)
    } catch (error) {
      useNumber(error)
    }
  }
  /** For an app with an unknown number: looks for its name on the TV. */
  function launchFound(app) {
    try {
      tizen.application.getAppsInfo(function (all) {
        var found = all.filter(function (one) { return one.name.toLowerCase().indexOf(app.find) === 0 })[0]
        if (found) launchByName(app, found.id); else fail('nie ma aplikacji ' + app.name)
      }, function (error) { fail('lista: ' + (error.message || error.name)) })
    } catch (error) {
      fail('lista: ' + (error.message || error.name))
    }
  }
  /** A page needs the browser of the TV, only there the remote control moves a pointer. */
  function openPage(url) {
    var browsers = ['org.tizen.browser', null], number = '3201907018784'
    var useNext = function () {
      if (wasHidden) return
      if (!browsers.length) { launchApp(number); return } // opens the browser without the page
      var isDone = false, id = browsers.shift()
      var skip = function (error) {
        if (isDone) return
        isDone = true
        if (error) problems.push(error.message || error.name)
        useNext()
      }
      try {
        tizen.application.launchAppControl(new tizen.ApplicationControl('http://tizen.org/appcontrol/operation/view', url), id, null, skip)
        setTimeout(skip, 3000)
      } catch (error) {
        skip(error)
      }
    }
    useNext()
  }
  /** From the installed app: TizenBrew takes the name of the module to start. */
  function askTizenBrew(app) {
    var isDone = false
    var useApp = function () {
      if (isDone || wasHidden) return
      isDone = true
      launchApp(TIZENBREW) // it starts its own favourite module
    }
    try {
      var name = JSON.stringify({ moduleName: app.module, moduleType: 'npm', args: '' })
      var control = new tizen.ApplicationControl('http://tizen.org/appcontrol/operation/default', null, null, null, [new tizen.ApplicationControlData('module', [name])])
      // Just after the TV starts this is slow. A second launch without the module would only show the list of TizenBrew.
      tizen.application.launchAppControl(control, TIZENBREW, function () { isDone = true }, useApp)
      setTimeout(useApp, 20000)
    } catch (error) {
      useApp()
    }
  }
  /** TizenBrew has to start its modules itself, only then it adds its changes to the page. */
  function launchModule(app) {
    var socket = new WebSocket('ws://127.0.0.1:8081'), isDone = false
    var useApp = function () {
      if (isDone) return
      isDone = true
      launchApp(app.id)
    }
    socket.onerror = useApp
    setTimeout(useApp, 4000)
    socket.onopen = function () { socket.send(JSON.stringify({ type: 4 })) } // 4 = GetModules
    socket.onmessage = function (event) {
      var data = JSON.parse(event.data)
      if (data.type !== 4 || isDone) return
      var module = (data.payload || []).filter(function (one) { return one.fullName.toLowerCase().indexOf(app.module) !== -1 })[0]
      if (!module) return useApp()
      isDone = true
      module.keys.forEach(function (key) { try { tizen.tvinputdevice.registerKey(key) } catch (error) { /* works without this key */ } })
      socket.send(JSON.stringify({ type: 5, payload: module })) // 5 = LaunchModule
      setTimeout(function () { location.href = module.appPath }, 200)
    }
  }
  function close() {
    isOpening = false
    MUSIC.fadeIn()
    flash.className = ''
    write('open ' + APPS[chosen].command)
  }
  function fail(reason) {
    close()
    write('błąd: ' + problems.concat(reason).join(' / '))
  }
  function open() {
    if (isOpening) return
    var app = APPS[chosen], isTv = /Tizen/.test(navigator.userAgent), isInstalled = location.protocol === 'file:'
    isOpening = true
    MUSIC.fadeOut()
    wasHidden = false
    problems = []
    write('open ' + app.command + ' ...')
    flash.style.left = middle(chosen) * 4 + 'px'
    flash.style.top = '680px'
    flash.style.background = app.color
    flash.className = 'on'
    setTimeout(function () {
      if (!isTv) {
        close()
        write('na telewizorze otworzy się ' + app.name)
      } else if (IS_PAGE && app.url) location.href = app.url
      else if (IS_PAGE) launchFromPage(app.id)
      else if (app.url) openPage(app.url)
      else if (app.find) launchFound(app)
      else if (app.app && isInstalled) launchByName(app, app.app)
      else if (app.module && isInstalled) askTizenBrew(app)
      else if (app.module) launchModule(app)
      else launchApp(app.id)
    }, 800)
    if (isTv) setTimeout(function () { if (isOpening) close() }, 25000)
  }

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) return
    wasHidden = true
    close()
  })
  document.addEventListener('keydown', function (event) {
    if (event.keyCode === 37) choose(chosen - 1)
    else if (event.keyCode === 39) choose(chosen + 1)
    else if (event.keyCode === 13) open()
    else if (event.keyCode === 40) MUSIC.toggle()
    else if (event.keyCode === 38) MUSIC.next()
    else if (event.keyCode === 10009) leave()
  })

  /** The back button: the installed app ends, the module goes back to TizenBrew. */
  function leave() {
    if (location.protocol === 'file:') tizen.application.getCurrentApplication().exit()
    else history.back()
  }

  /* ---------- the clock and the start ---------- */
  function tick() {
    var now = new Date(), two = function (n) { return (n < 10 ? '0' : '') + n }
    find('#clock b').textContent = two(now.getHours()) + ':' + two(now.getMinutes())
    find('#clock small').textContent = now.toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' }) + ' · v' + VERSION + (IS_PAGE ? ' · strona 3' : '')
  }
  function fit() {
    var scale = Math.min(innerWidth / 1920, innerHeight / 1080)
    tv.style.transform = 'translate(' + (innerWidth - 1920 * scale) / 2 + 'px,' + (innerHeight - 1080 * scale) / 2 + 'px) scale(' + scale + ')'
  }
  addEventListener('resize', fit)
  fit()
  tick()
  setInterval(tick, 5000)
  choose(0)
  loadNews(4)
  if (document.fonts) document.fonts.onloadingdone = talk // the bubble gets a new size
  setInterval(function () { if (!isOpening) { turn++; talk() } }, 12000)
  setInterval(function () { if (!document.hidden) draw(performance.now() / 1000) }, 66)
  window.MENU_READY = true
})()
