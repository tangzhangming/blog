/*
 * tzm 主题脚本（无依赖）
 * 深色模式切换 · 手机菜单 · 回到顶部 · 代码块语言标签与复制 · 目录滚动高亮
 */
;(function () {
  'use strict'

  var doc = document
  var root = doc.documentElement

  /* ---------- 深色模式：偏好写入主域 cookie，主站与博客共用 ---------- */
  var siteDomain = root.getAttribute('data-site-domain') || ''

  function writeThemeCookie(theme) {
    var cookie = 'theme=' + theme + '; path=/; max-age=31536000; samesite=lax'
    // 仅在线上域名下带 domain；localhost 等开发环境不能设置带 domain 的 cookie
    if (siteDomain && location.hostname !== siteDomain && location.hostname.endsWith(siteDomain)) {
      cookie += '; domain=.' + siteDomain
    }
    doc.cookie = cookie
  }

  var toggle = doc.getElementById('theme-toggle')
  if (toggle) {
    toggle.addEventListener('click', function () {
      var dark = !root.classList.contains('dark')
      root.classList.toggle('dark', dark)
      writeThemeCookie(dark ? 'dark' : 'light')
    })
  }

  /* ---------- 手机菜单：点击外部或按 Esc 关闭 ---------- */
  var menu = doc.getElementById('mobile-menu')
  if (menu) {
    doc.addEventListener('click', function (e) {
      if (menu.open && !menu.contains(e.target)) menu.open = false
    })
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.open) {
        menu.open = false
        var summary = menu.querySelector('summary')
        if (summary) summary.focus()
      }
    })
  }

  /* ---------- 回到顶部 ---------- */
  var toTop = doc.querySelector('[data-scroll-top]')
  if (toTop) {
    toTop.addEventListener('click', function (e) {
      e.preventDefault()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    })
  }

  /* ---------- 文章页返回：从站内页面打开时回到来源页，否则回首页 ---------- */
  var back = doc.querySelector('[data-post-back]')
  if (back) {
    back.addEventListener('click', function (e) {
      var ref = doc.referrer
      if (!ref) return
      try {
        var url = new URL(ref)
        if (url.origin === location.origin && url.pathname !== location.pathname) {
          e.preventDefault()
          location.href = ref
        }
      } catch (err) {}
    })
  }

  /* ---------- 代码块：语言标签 + 复制按钮 ---------- */
  Array.prototype.forEach.call(doc.querySelectorAll('.highlight'), function (block) {
    var code = block.querySelector('pre code')
    if (!code || block.querySelector('.code-header')) return

    var header = doc.createElement('div')
    header.className = 'code-header'

    var lang = doc.createElement('span')
    lang.textContent = code.getAttribute('data-lang') || 'text'

    var btn = doc.createElement('button')
    btn.type = 'button'
    btn.className = 'code-copy'
    btn.setAttribute('aria-label', '复制代码')
    btn.textContent = '复制'

    btn.addEventListener('click', function () {
      var text = code.innerText
      var done = function (ok) {
        btn.textContent = ok ? '已复制' : '复制失败'
        setTimeout(function () {
          btn.textContent = '复制'
        }, 1500)
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(
          function () {
            done(true)
          },
          function () {
            done(false)
          },
        )
      } else {
        // 非安全上下文（例如 http 下本地调试）退回到 execCommand
        var ta = doc.createElement('textarea')
        ta.value = text
        ta.setAttribute('readonly', '')
        ta.style.position = 'fixed'
        ta.style.opacity = '0'
        doc.body.appendChild(ta)
        ta.select()
        var ok = false
        try {
          ok = doc.execCommand('copy')
        } catch (e) {}
        doc.body.removeChild(ta)
        done(ok)
      }
    })

    header.appendChild(lang)
    header.appendChild(btn)
    block.classList.add('has-header')
    block.insertBefore(header, block.firstChild)
  })

  /* ---------- 目录：滚动时高亮当前所在章节 ---------- */
  var links = doc.querySelectorAll('.toc a[href^="#"]')
  if (!links.length) return

  var headings = []
  Array.prototype.forEach.call(links, function (a) {
    var id = decodeURIComponent(a.getAttribute('href').slice(1))
    var el = doc.getElementById(id)
    if (el) headings.push({ el: el, href: a.getAttribute('href') })
  })
  if (!headings.length) return

  function update() {
    var offset = 96 // 粘性头部 + 一点余量
    var current = null
    for (var i = 0; i < headings.length; i++) {
      if (headings[i].el.getBoundingClientRect().top <= offset) current = headings[i]
    }
    // 滚到底时高亮最后一项
    if (window.innerHeight + window.scrollY >= root.scrollHeight - 4) {
      current = headings[headings.length - 1]
    }
    Array.prototype.forEach.call(links, function (a) {
      a.classList.toggle('active', !!current && a.getAttribute('href') === current.href)
    })
  }

  var ticking = false
  function onScroll() {
    if (ticking) return
    ticking = true
    window.requestAnimationFrame(function () {
      ticking = false
      update()
    })
  }

  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
  update()
})()
