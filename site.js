/* =====================================================================
   Rayan Connect — site script (plain JavaScript, no framework)
   ---------------------------------------------------------------------
   SETTINGS: edit these values to configure the site.
   ===================================================================== */
var RC_CONFIG = {
  /* Contact form endpoint. Paste a Formspree / Web3Forms / Basin URL (or your
     own API) that accepts a JSON POST. Leave empty to send enquiries via
     WhatsApp instead. */
  formEndpoint: '',
  /* Google Sheet logging. Paste the Google Apps Script "Web app" URL here
     (it ends in /exec). Every enquiry is then saved as a new row in your
     sheet before WhatsApp opens. Leave empty to turn sheet logging off. */
  sheetEndpoint: '',
  /* WhatsApp number in international format, digits only */
  whatsappNumber: '923345333313',
  /* Google Maps location */
  map: { lat: 24.457066, lng: 39.617977 },
  /* Used to prefill the enquiry message from industry links */
  industries: {
    technology: 'Technology',
    'real-estate': 'Real Estate',
    construction: 'Construction',
    trading: 'Trading and Commerce',
    healthcare: 'Healthcare',
    'professional-services': 'Professional Services',
  },
}

;(function () {
  'use strict'
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  var $ = function (s, r) { return (r || document).querySelector(s) }
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)) }
  var swap = function (el, from, to) {
    if (!el) return
    from.forEach(function (c) { el.classList.remove(c) })
    to.forEach(function (c) { el.classList.add(c) })
  }
  var waLink = function (msg) {
    return 'https://wa.me/' + RC_CONFIG.whatsappNumber + (msg ? '?text=' + encodeURIComponent(msg) : '')
  }
  var ICON_MENU = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" class="h-5 w-5" aria-hidden="true"><path d="M4 8h16M4 16h10"/></svg>'
  var ICON_CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" class="h-5 w-5" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
  var ICON_ALERT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" class="h-4 w-4 shrink-0" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/></svg>'
  var ICON_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" class="h-7 w-7" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
  var ICON_WA = '<svg viewBox="0 0 24 24" fill="currentColor" class="h-6 w-6" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.2-1.36A9.93 9.93 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.1.8.83-3-.2-.31a8.22 8.22 0 1 1 6.97 3.84Zm4.5-6.15c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.56.12-.16.25-.64.8-.78.97-.14.16-.29.18-.53.06a6.7 6.7 0 0 1-3.32-2.9c-.25-.43.25-.4.71-1.33.08-.16.04-.3-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.41-.56-.42h-.47a.9.9 0 0 0-.66.31 2.77 2.77 0 0 0-.86 2.06 4.82 4.82 0 0 0 1 2.56 11 11 0 0 0 4.24 3.74c1.58.68 2.2.74 2.99.62.48-.07 1.46-.6 1.67-1.18.2-.58.2-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z"/></svg>'

  /* ---------------- Header: transparent on top, solid when scrolled ---------------- */
  var header = $('header.fixed')
  var menu = $('#mobile-menu')
  var toggle = $('button[aria-controls="mobile-menu"]')
  var menuOpen = false
  function paintHeader() {
    if (!header) return
    var scrolled = window.scrollY > 24
    var light = false // light theme: dark header text on every page
    var bar = header.firstElementChild
    swap(header, ['bg-transparent', 'bg-forest', 'bg-ivory/92', 'shadow-[0_1px_0_rgb(11_63_48/0.08)]', 'backdrop-blur-md'],
      menuOpen ? ['bg-forest'] : scrolled ? ['bg-ivory/92', 'shadow-[0_1px_0_rgb(11_63_48/0.08)]', 'backdrop-blur-md'] : ['bg-transparent'])
    swap(bar, ['h-20', 'lg:h-24', 'h-[4.5rem]'], scrolled ? ['h-[4.5rem]'] : ['h-20', 'lg:h-24'])
    var useLight = light || menuOpen
    var logo = header.querySelector('picture')
    if (logo) {
      var name = useLight ? 'logo-horizontal-reversed' : 'logo-horizontal'
      var src = logo.querySelector('source'); var img = logo.querySelector('img')
      if (src) src.srcset = '/' + name + '.webp'
      if (img) {
        img.src = '/' + name + '.png'
        swap(img, ['w-[136px]', 'lg:w-[150px]', 'w-[124px]'], scrolled ? ['w-[124px]'] : ['w-[136px]', 'lg:w-[150px]'])
      }
    }
    $$('nav[aria-label="Main"] a', header).forEach(function (a) {
      swap(a, ['text-ivory/80', 'hover:text-ivory', 'text-ink/70', 'hover:text-forest'], light ? ['text-ivory/80', 'hover:text-ivory'] : ['text-ink/70', 'hover:text-forest'])
      if (a.getAttribute('aria-current') === 'page') swap(a, ['!text-ivory', '!text-forest'], [light ? '!text-ivory' : '!text-forest'])
    })
    swap(toggle, ['border-ivory/25', 'text-ivory', 'border-forest/15', 'text-forest'], useLight ? ['border-ivory/25', 'text-ivory'] : ['border-forest/15', 'text-forest'])
  }
  function setMenu(open) {
    if (!menu || !toggle) return
    menuOpen = open
    menu.hidden = !open
    menu.classList.toggle('is-open', open)
    toggle.setAttribute('aria-expanded', String(open))
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
    toggle.innerHTML = open ? ICON_CLOSE : ICON_MENU
    document.body.style.overflow = open ? 'hidden' : ''
    if (open) { var f = menu.querySelector('a,button'); if (f) f.focus() }
    paintHeader()
  }
  if (toggle) toggle.addEventListener('click', function () { setMenu(!menuOpen) })
  document.addEventListener('keydown', function (e) {
    if (!menuOpen) return
    if (e.key === 'Escape') { setMenu(false); toggle.focus() }
    if (e.key === 'Tab') {
      var items = $$('a,button', menu); var first = items[0]; var last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
  })
  window.addEventListener('resize', function () { if (menuOpen && window.innerWidth >= 1280) setMenu(false) })

  /* ---------------- Floating WhatsApp button ---------------- */
  var waFloat = $('.wa-float')

  /* ---------------- Scroll-linked effects ---------------- */
  var progressBars = $$('[data-progress]')
  var whyMark = $('[data-why-mark]')
  var heroText = $('#hero [data-hero-text]')
  function onScroll() {
    paintHeader()
    if (waFloat) waFloat.classList.toggle('is-visible', window.scrollY > 500)
    var vh = window.innerHeight
    progressBars.forEach(function (bar) {
      var box = bar.parentElement.parentElement.getBoundingClientRect()
      var p = reduceMotion ? 1 : Math.min(1, Math.max(0, (vh * 0.8 - box.top) / (box.height + vh * 0.2)))
      bar.style.transform = bar.getAttribute('data-progress') === 'x' ? 'scaleX(' + p + ')' : 'scaleY(' + p + ')'
    })
    if (whyMark && !reduceMotion) {
      var r = whyMark.closest('section').getBoundingClientRect()
      var q = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)))
      whyMark.style.transform = 'rotate(' + (-30 + 90 * q) + 'deg) rotateX(' + (18 - 30 * q) + 'deg)'
    }
    if (heroText && !reduceMotion) {
      var h = heroText.closest('section').getBoundingClientRect()
      var s = Math.min(1, Math.max(0, -h.top / h.height))
      heroText.style.opacity = String(Math.min(1, Math.max(0, 1 - (s - 0.2) / 0.6)))
      heroText.style.transform = 'translateY(' + Math.max(0, (s - 0.1) / 0.9) * 80 + 'px)'
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)

  /* ---------------- Reveal on scroll ---------------- */
  var reveals = $$('[data-reveal]')
  reveals.forEach(function (el) {
    var d = parseFloat(el.getAttribute('data-delay') || '0')
    if (d) el.style.transitionDelay = d + 's'
  })
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target) }
      })
    }, { rootMargin: '0px 0px -10% 0px' })
    reveals.forEach(function (el) { io.observe(el) })
  } else {
    reveals.forEach(function (el) { el.classList.add('in') })
  }

  /* ---------------- Setup timeline ---------------- */
  var stageBtns = $$('[data-stage]')
  var panel = $('#stage-panel')
  function selectStage(btn) {
    var data = JSON.parse(btn.getAttribute('data-stage'))
    stageBtns.forEach(function (b) {
      var on = b === btn
      b.setAttribute('aria-pressed', String(on))
      var circle = b.children[0]; var title = b.children[1] && b.children[1].children[0]
      swap(circle, ['border-gold', 'bg-gold', 'text-forest-deep', 'border-ivory/25', 'bg-forest', 'text-ivory/80', 'group-hover:border-gold/70'],
        on ? ['border-gold', 'bg-gold', 'text-forest-deep'] : ['border-ivory/25', 'bg-forest', 'text-ivory/80', 'group-hover:border-gold/70'])
      swap(title, ['text-gold-soft', 'text-ivory'], [on ? 'text-gold-soft' : 'text-ivory'])
    })
    if (!panel) return
    var inner = panel.firstElementChild
    var ps = inner.querySelectorAll('p')
    var list = inner.querySelector('ul')
    var tpl = list.querySelector('li')
    inner.classList.remove('stage-in'); void inner.offsetWidth; inner.classList.add('stage-in')
    ps[0].textContent = 'Stage ' + data.number
    ps[1].textContent = data.title
    var svg = tpl.querySelector('svg').outerHTML
    var liClass = tpl.className
    list.innerHTML = data.detail.map(function (d) {
      var t = document.createElement('span'); t.textContent = d
      return '<li class="' + liClass + '">' + svg + t.innerHTML + '</li>'
    }).join('')
  }
  stageBtns.forEach(function (b) {
    ;['click', 'mouseenter', 'focus'].forEach(function (ev) { b.addEventListener(ev, function () { selectStage(b) }) })
  })

  /* ---------------- Insights filter ---------------- */
  var filterBtns = $$('[data-filter]')
  var items = $$('[data-category]')
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.getAttribute('data-filter')
      filterBtns.forEach(function (b) {
        var on = b === btn
        b.setAttribute('aria-pressed', String(on))
        swap(b, ['bg-forest', 'text-ivory', 'bg-white', 'text-ink/75', 'ring-1', 'ring-forest/10', 'hover:text-forest', 'hover:ring-forest/30'],
          on ? ['bg-forest', 'text-ivory'] : ['bg-white', 'text-ink/75', 'ring-1', 'ring-forest/10', 'hover:text-forest', 'hover:ring-forest/30'])
      })
      items.forEach(function (li, i) {
        var show = cat === 'All' || li.getAttribute('data-category') === cat
        li.hidden = !show
        if (i === 0) li.classList.toggle('md:col-span-2', cat === 'All')
        if (show) { li.classList.remove('fade-in'); void li.offsetWidth; li.classList.add('fade-in') }
      })
    })
  })

  /* ---------------- Google Map (loads when scrolled near) ---------------- */
  $$('[data-map]').forEach(function (box) {
    var slot = box.firstElementChild
    var load = function () {
      slot.innerHTML = '<iframe title="Map showing Rayan Connect at Quba Road, Madinah Al Munawwarah" src="https://www.google.com/maps?q=' +
        RC_CONFIG.map.lat + ',' + RC_CONFIG.map.lng + '&z=16&output=embed" class="h-full w-full border-0 [filter:saturate(0.6)_contrast(1.02)]" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>'
    }
    if ('IntersectionObserver' in window) {
      var mo = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { load(); mo.disconnect() } }, { rootMargin: '300px' })
      mo.observe(box)
    } else load()
  })

  /* ---------------- Contact form ---------------- */
  var form = $('form[aria-labelledby="enquiry-title"]')
  if (form) initForm(form)

  function initForm(form) {
    var names = ['fullName', 'email', 'phone', 'country', 'company', 'service', 'investment', 'message']
    var field = function (n) { return form.elements.namedItem(n) }
    var touched = {}
    var BAD = ['border-red-700/70']; var GOOD = ['border-forest/15', 'hover:border-forest/30']

    // Prefill from links such as contact.html?service=misa-guidance&industry=technology
    var params = new URLSearchParams(location.search)
    var svc = params.get('service')
    if (svc && field('service').querySelector('option[value="' + svc + '"]')) field('service').value = svc
    var ind = RC_CONFIG.industries[params.get('industry')]
    if (ind && !field('message').value) field('message').value = 'I am interested in setting up a ' + ind.toLowerCase() + ' business in Saudi Arabia.'

    function values() {
      var v = {}; names.forEach(function (n) { v[n] = field(n).value }); return v
    }
    function validate(v) {
      var e = {}
      if (v.fullName.trim().length < 2) e.fullName = 'Enter your full name.'
      if (!v.email.trim()) e.email = 'Enter your email address.'
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = 'Enter a valid email address, like name@company.com.'
      var digits = v.phone.replace(/[^\d]/g, '')
      if (!v.phone.trim()) e.phone = 'Enter a phone number, including the country code.'
      else if (!/^\+?[\d\s()-]+$/.test(v.phone.trim()) || digits.length < 8 || digits.length > 15) e.phone = 'Enter a valid phone number, for example +966 55 123 4567.'
      if (!v.country) e.country = 'Select your country.'
      if (!v.service) e.service = 'Select the service you need.'
      if (!v.investment) e.investment = 'Select your planned investment.'
      if (v.message.trim().length < 10) e.message = 'Tell us a little about your plans (at least 10 characters).'
      if (v.message.length > 3000) e.message = 'Keep your message under 3,000 characters.'
      return e
    }
    function paint(errs) {
      names.forEach(function (n) {
        var el = field(n); var id = 'err-' + n
        var old = document.getElementById(id); if (old) old.remove()
        var bad = touched[n] && errs[n]
        el.setAttribute('aria-invalid', bad ? 'true' : 'false')
        swap(el, bad ? GOOD : BAD, bad ? BAD : GOOD)
        if (bad) {
          el.setAttribute('aria-describedby', id)
          var p = document.createElement('p'); p.id = id
          p.className = 'mt-2 flex items-center gap-1.5 text-sm text-red-800'
          p.innerHTML = ICON_ALERT + ' <span></span>'; p.lastChild.textContent = errs[n]
          el.parentNode.appendChild(p)
        } else el.removeAttribute('aria-describedby')
      })
    }
    names.forEach(function (n) {
      var el = field(n)
      el.addEventListener('blur', function () { touched[n] = true; paint(validate(values())) })
      el.addEventListener('input', function () { if (touched[n]) paint(validate(values())) })
      el.addEventListener('change', function () { if (touched[n]) paint(validate(values())) })
    })

    function compose(v) {
      var opt = field('service').selectedOptions[0]
      var lines = ['Hello Rayan Connect, I would like to make an enquiry.', '', 'Name: ' + v.fullName, 'Email: ' + v.email, 'Phone: ' + v.phone, 'Country: ' + v.country]
      if (v.company) lines.push('Company: ' + v.company)
      var inv = field('investment').selectedOptions[0]
      lines.push('Service: ' + (opt ? opt.textContent : v.service), 'Planned investment: ' + (inv ? inv.textContent : v.investment), '', v.message)
      return lines.join('\n')
    }

    /* Save a copy of every enquiry: to the Google Sheet (if sheetEndpoint is set)
       and to Netlify Forms (Netlify dashboard > Forms > enquiry). Neither waits,
       so WhatsApp still opens instantly. */
    function logEnquiry(v) {
      var label = function (n) { var o = field(n).selectedOptions && field(n).selectedOptions[0]; return o && o.value ? o.textContent : v[n] }
      var row = new URLSearchParams({
        date: new Date().toLocaleString('en-GB', { timeZone: 'Asia/Riyadh' }),
        name: v.fullName, email: v.email, phone: v.phone, country: v.country, company: v.company,
        service: label('service'), investment: label('investment'), message: v.message, page: location.href,
      })
      if (RC_CONFIG.sheetEndpoint) {
        try {
          if (!(navigator.sendBeacon && navigator.sendBeacon(RC_CONFIG.sheetEndpoint, row)))
            fetch(RC_CONFIG.sheetEndpoint, { method: 'POST', mode: 'no-cors', body: row, keepalive: true }).catch(function () {})
        } catch (e) {}
      }
      try {
        var nf = new URLSearchParams(new FormData(form)); nf.set('form-name', 'enquiry')
        nf.set('service', label('service')); nf.set('investment', label('investment'))
        if (/^https?:/.test(location.protocol)) fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: nf.toString(), keepalive: true }).catch(function () {})
      } catch (e) {}
    }

    var banner = null
    function showError(msg, v) {
      if (banner) banner.remove()
      banner = document.createElement('div')
      banner.setAttribute('role', 'alert'); banner.tabIndex = -1; banner.className = 'outline-none'
      banner.innerHTML = '<div class="mt-6 flex gap-3 rounded-xl bg-red-50 p-4 text-[0.9375rem] text-red-900 ring-1 ring-red-200">' + ICON_ALERT.replace('h-4 w-4', 'mt-0.5 h-5 w-5') +
        '<div><p class="font-medium">Your enquiry was not sent.</p><p class="mt-1"><span></span> Check your connection and try again, or <a target="_blank" rel="noopener noreferrer" class="font-medium underline">send it on WhatsApp</a>.</p></div></div>'
      banner.querySelector('span').textContent = msg
      banner.querySelector('a').href = waLink(compose(v))
      var intro = form.querySelector('h2 + p')
      intro.parentNode.insertBefore(banner, intro.nextSibling)
      banner.focus()
    }

    function showDone(kind, url) {
      var box = document.createElement('div')
      box.setAttribute('role', 'status'); box.tabIndex = -1
      box.className = 'flex min-h-[420px] flex-col items-start justify-center rounded-[var(--radius-card)] bg-white p-8 ring-1 ring-forest/8 outline-none sm:p-12 fade-in'
      var html = '<span class="grid h-14 w-14 place-items-center rounded-full bg-forest text-gold">' + (kind === 'success' ? ICON_CHECK : ICON_WA) + '</span>'
      if (kind === 'success') {
        html += '<h3 class="mt-8 text-3xl">Enquiry submitted</h3><p class="mt-4 max-w-md leading-relaxed text-ink/70">Thank you. Your enquiry has reached Rayan Connect and a member of our team will be in touch using the details you provided.</p>'
      } else {
        html += '<h3 class="mt-8 text-3xl">Finish sending on WhatsApp</h3><p class="mt-4 max-w-md leading-relaxed text-ink/70">Your enquiry has been written out in a new WhatsApp chat with our team. Press send in WhatsApp to submit it. If the chat did not open, use the button below.</p>' +
          '<a target="_blank" rel="noopener noreferrer" class="wa-open mt-8 inline-flex min-h-12 items-center gap-2.5 rounded-full bg-forest px-6 py-3.5 font-medium text-ivory hover:bg-forest-soft">' + ICON_WA.replace('h-6 w-6', 'h-4 w-4') + ' Open WhatsApp</a>'
      }
      html += '<button type="button" class="mt-6 text-[0.9375rem] font-medium text-forest underline decoration-gold decoration-2 underline-offset-4 hover:text-gold-deep">' + (kind === 'success' ? 'Send another enquiry' : 'Back to the form') + '</button>'
      box.innerHTML = html
      if (url) box.querySelector('.wa-open').href = url
      box.querySelector('button').addEventListener('click', function () {
        if (kind === 'success') { form.reset(); touched = {} }
        box.remove(); form.hidden = false
      })
      form.hidden = true
      form.parentNode.insertBefore(box, form.nextSibling)
      box.focus()
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault()
      var v = values(); var errs = validate(v)
      names.forEach(function (n) { touched[n] = true })
      paint(errs)
      var keys = Object.keys(errs)
      if (keys.length) { field(keys[0]).focus(); return }
      if (form.elements.namedItem('website') && form.elements.namedItem('website').value) { showDone('success'); return } // honeypot
      if (banner) { banner.remove(); banner = null }

      if (!RC_CONFIG.formEndpoint) {
        logEnquiry(v)
        var url = waLink(compose(v))
        window.open(url, '_blank', 'noopener,noreferrer')
        showDone('whatsapp', url)
        return
      }
      var btn = form.querySelector('button[type="submit"]')
      var label = btn.innerHTML
      btn.disabled = true
      btn.innerHTML = '<span class="h-4 w-4 animate-spin rounded-full border-2 border-forest-deep/30 border-t-forest-deep" aria-hidden="true"></span> Submitting…'
      var payload = Object.assign({}, v, { source: location.href })
      fetch(RC_CONFIG.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) })
        .then(function (res) {
          if (!res.ok) throw new Error('The server responded with status ' + res.status + '.')
          form.reset(); touched = {}
          showDone('success')
        })
        .catch(function (err) { showError(err && err.message ? err.message : 'The enquiry could not be sent.', v) })
        .then(function () { btn.disabled = false; btn.innerHTML = label })
    })

    var note = form.querySelector('[data-form-note]')
    if (note) note.textContent = RC_CONFIG.formEndpoint
      ? 'We use your details only to respond to your enquiry.'
      : 'Your enquiry will open in WhatsApp, ready to send to our team.'
  }

  /* ---------------- 3D hero: load only on capable devices ---------------- */
  function canRun3D() {
    if (window.matchMedia('(max-width: 767px)').matches) return false
    var nav = navigator
    if (nav.connection && nav.connection.saveData) return false
    if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return false
    try { var c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch (e) { return false }
  }
  if ($('#hero-visual') && canRun3D()) {
    var s = document.createElement('script')
    s.src = '/hero3d.js'; s.async = true
    document.body.appendChild(s)
  }

  /* ---------------- Hero skyline: start the building animation once the photo is ready ---------------- */
  var skyHero = $('.rc-hero')
  if (skyHero) {
    var started = false
    var go = function () { if (!started) { started = true; skyHero.classList.add('is-go') } }
    var pics = $$('.rc-sky, .rc-fg', skyHero)
    var pending = pics.length
    pics.forEach(function (im) {
      if (im.complete && im.naturalWidth) { if (--pending === 0) go() }
      else { im.addEventListener('load', function () { if (--pending === 0) go() }); im.addEventListener('error', go) }
    })
    if (!pending) go()
    setTimeout(go, 3000)
  }

  onScroll()
})()
