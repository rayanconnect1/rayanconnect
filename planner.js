/* =====================================================================
   Rayan Connect: Saudi Setup Planner
   ---------------------------------------------------------------------
   A five-question wizard that builds a personalised setup roadmap.
   All wording below is general guidance. Edit the text in PLAN_TEXT to
   change what visitors see. The WhatsApp number comes from RC_CONFIG in
   site.js.
   ===================================================================== */
;(function () {
  'use strict'
  var root = document.getElementById('rc-planner')
  if (!root) return

  var form = document.getElementById('rc-planner-form')
  var steps = Array.prototype.slice.call(form.querySelectorAll('.rc-step'))
  var back = document.getElementById('rc-back')
  var next = document.getElementById('rc-next')
  var err = document.getElementById('rc-planner-error')
  var result = document.getElementById('rc-result')
  var bar = document.getElementById('rc-progress-bar')
  var numEl = document.getElementById('rc-step-num')
  var current = 0
  document.getElementById('rc-step-total').textContent = steps.length

  var LABELS = {
    investor: {
      'foreign-company': 'a foreign company',
      'foreign-individual': 'a foreign individual investor',
      gcc: 'a GCC national or company',
      saudi: 'a Saudi national or company',
    },
    presence: {
      'new-company': 'a new Saudi company',
      branch: 'a branch of an existing company',
      rhq: 'a regional headquarters',
      unsure: 'a structure still to be decided',
    },
    industry: {
      technology: 'Technology',
      'real-estate': 'Real Estate',
      construction: 'Construction',
      trading: 'Trading and Commerce',
      healthcare: 'Healthcare',
      'professional-services': 'Professional Services',
      other: 'Another sector',
    },
    timing: {
      exploring: 'Exploring the market',
      months: 'In the next 3 to 6 months',
      now: 'As soon as possible',
    },
  }

  var SECTOR_NOTES = {
    technology: 'Technology activities are generally open to foreign investment, but some (such as fintech, telecoms or data services) need extra approval from a sector regulator.',
    'real-estate': 'Real estate activities can involve specific rules on ownership and development, so the exact activity needs to be defined carefully at the start.',
    construction: 'Contracting businesses usually need classification and sector registrations in addition to the company setup itself.',
    trading: 'For trading, the ownership structure and the exact trading activity decide which conditions apply, so these are worth settling early.',
    healthcare: 'Healthcare activities are regulated and usually need approvals or licences from the health authorities as well as the company registration.',
    'professional-services': 'Some professional services (for example legal, engineering or accounting) need professional licensing or registration with the relevant body.',
    other: 'We will check how your specific activity is classified and which approvals it may need.',
  }

  function val(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked')
    return el ? el.value : ''
  }

  function show(i) {
    steps.forEach(function (s, k) { s.hidden = k !== i })
    current = i
    back.hidden = i === 0
    next.querySelector('span').textContent = i === steps.length - 1 ? 'See my plan' : 'Continue'
    numEl.textContent = i + 1
    bar.style.width = ((i + 1) / steps.length) * 100 + '%'
    err.hidden = true
  }

  function stepValid(i) {
    return !!steps[i].querySelector('input:checked')
  }

  /* Move on automatically when a choice is made, for a quicker flow */
  steps.forEach(function (s, i) {
    s.addEventListener('change', function () {
      err.hidden = true
      if (i < steps.length - 1) setTimeout(function () { if (current === i) { show(i + 1); focusStep() } }, 220)
    })
  })

  function focusStep() {
    var first = steps[current].querySelector('input:checked') || steps[current].querySelector('input')
    if (first) first.focus({ preventScroll: true })
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault()
    if (!stepValid(current)) { err.hidden = false; return }
    if (current < steps.length - 1) { show(current + 1); focusStep(); return }
    buildResult()
  })
  back.addEventListener('click', function () { if (current > 0) { show(current - 1); focusStep() } })

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] })
  }
  function list(items) {
    return '<ul class="rc-check">' + items.map(function (t) { return '<li>' + esc(t) + '</li>' }).join('') + '</ul>'
  }

  function plan(a) {
    var foreign = a.investor === 'foreign-company' || a.investor === 'foreign-individual'
    var isCompany = a.investor === 'foreign-company' || a.presence === 'branch' || a.presence === 'rhq'
    var p = { services: [], stages: [], docs: [], decisions: [], first: '' }

    // Services that apply
    if (foreign || a.presence === 'rhq') p.services.push(['MISA Guidance', 'service-misa-guidance.html'])
    p.services.push(['Company Formation', 'service-company-formation.html'])
    p.services.push(['Commercial Registration (CR) Support', 'service-commercial-registration.html'])
    if (a.presence === 'unsure' || a.timing === 'exploring' || a.presence === 'rhq') p.services.push(['Business Advisory', 'service-business-advisory.html'])

    // Stages
    var planItems = ['Define your business activity precisely for ' + LABELS.industry[a.industry].toLowerCase()]
    if (a.presence === 'unsure') planItems.push('Compare the structures available to you (new company, branch or regional HQ)')
    planItems.push('Agree a realistic plan and timeline')
    p.stages.push({ n: '01', t: 'Plan', items: planItems })

    var structItems = []
    if (a.presence === 'branch') structItems.push('Confirm that a branch suits your activity and how it will be governed by the parent company')
    else if (a.presence === 'rhq') structItems.push('Review the regional headquarters programme requirements and what they mean for your group')
    else if (a.presence === 'new-company') structItems.push('Choose the company type and agree ownership percentages and management')
    else structItems.push('Choose the most suitable structure with our advice')
    if (foreign) structItems.push('Check how foreign ownership rules apply to your activity')
    if (a.investor === 'gcc') structItems.push('Confirm whether GCC treatment applies to your activity, which can differ from other foreign investors')
    p.stages.push({ n: '02', t: 'Structure', items: structItems })

    var regItems = []
    if (foreign || a.presence === 'rhq') regItems.push('Investment registration or licensing with the Ministry of Investment (MISA)')
    regItems.push('Commercial Registration (CR) with the Ministry of Commerce')
    regItems.push('Follow-on registrations, such as the Chamber of Commerce, tax (ZATCA) and labour systems')
    if (a.industry !== 'other' && a.industry !== 'trading') regItems.push('Any sector approvals that apply to ' + LABELS.industry[a.industry].toLowerCase())
    p.stages.push({ n: '03', t: 'Register', items: regItems })

    var launchItems = []
    launchItems.push(a.city === 'undecided' ? 'Choose a city and secure premises where required' : 'Secure premises in ' + a.city + ' where required, and the municipal licence')
    launchItems.push('Open a corporate bank account')
    if (foreign) launchItems.push('Arrange visas and residency for managers and staff')
    launchItems.push('Plan hiring, including Saudisation (Nitaqat) requirements')
    p.stages.push({ n: '04', t: 'Launch', items: launchItems })

    // Documents
    if (isCompany && a.investor !== 'saudi') {
      p.docs.push('Parent company commercial registration or certificate of incorporation')
      p.docs.push('Articles or memorandum of association of the parent company')
      p.docs.push('Board resolution approving the Saudi entity and appointing its manager')
      p.docs.push('Recent audited financial statements of the parent company, where requested')
    }
    p.docs.push('Passport or national ID copies of owners and managers')
    if (a.investor === 'foreign-individual') p.docs.push('Proof of financial standing, such as a bank statement, where requested')
    if (a.investor !== 'saudi') p.docs.push('Attestation or legalisation of documents issued outside the Kingdom, where required')
    p.docs.push('A short description of the activities and the business plan')

    // Decisions
    p.decisions.push('Your exact business activity, described precisely')
    p.decisions.push('Ownership percentages and who will manage the company')
    if (a.city === 'undecided') p.decisions.push('Which city to be based in, and whether you need premises from day one')
    p.decisions.push('How many people you plan to hire in the first year')

    p.first = a.timing === 'now'
      ? 'Start gathering the documents below now. Documents issued abroad often need attestation, and that is usually the step that takes longest.'
      : a.timing === 'months'
        ? 'Use the next few weeks to settle your activity, structure and ownership, then start on attestation of documents so you are ready to apply.'
        : 'A free consultation is the quickest way to see whether Saudi Arabia fits your plans and what setting up would involve for you.'
    return p
  }

  function summaryText(a, p) {
    var lines = [
      'Hello Rayan Connect, I used the Setup Planner on your website.',
      '',
      'Investor: ' + LABELS.investor[a.investor],
      'Presence: ' + LABELS.presence[a.presence],
      'Sector: ' + LABELS.industry[a.industry],
      'Location: ' + (a.city === 'undecided' ? 'Not decided yet' : a.city),
      'Timing: ' + LABELS.timing[a.timing],
      '',
      'Services I may need: ' + p.services.map(function (s) { return s[0] }).join(', '),
      '',
      'Please contact me to discuss the next steps.',
    ]
    return lines.join('\n')
  }

  function contactService(a) {
    if (a.investor === 'foreign-company' || a.investor === 'foreign-individual' || a.presence === 'rhq') return 'misa-guidance'
    if (a.presence === 'unsure') return 'business-advisory'
    return 'company-formation'
  }

  function buildResult() {
    var a = { investor: val('investor'), presence: val('presence'), industry: val('industry'), city: val('city'), timing: val('timing') }
    var p = plan(a)
    var text = summaryText(a, p)
    try { sessionStorage.setItem('rc-plan', text) } catch (e) { /* storage blocked */ }
    var wa = 'https://wa.me/' + (window.RC_CONFIG ? RC_CONFIG.whatsappNumber : '923000571313') + '?text=' + encodeURIComponent(text)
    var contact = 'contact.html?service=' + contactService(a) + '&industry=' + encodeURIComponent(a.industry) + '&from=planner'

    var where = a.city === 'undecided' ? 'Saudi Arabia' : a.city
    var html = ''
    html += '<div class="rc-result-head">'
    html += '<p class="rc-eyebrow">Your setup roadmap</p>'
    html += '<h3>' + esc(cap(LABELS.presence[a.presence])) + ' in ' + esc(where) + '</h3>'
    html += '<p class="rc-result-sub">For ' + esc(LABELS.investor[a.investor]) + ' in ' + esc(LABELS.industry[a.industry].toLowerCase()) + '. ' + esc(LABELS.timing[a.timing]) + '.</p>'
    html += '</div>'

    html += '<div class="rc-first"><strong>Your first step</strong><p>' + esc(p.first) + '</p></div>'

    html += '<h4>The four stages for you</h4><ol class="rc-stages">'
    p.stages.forEach(function (s) {
      html += '<li><span class="rc-stage-n">' + s.n + '</span><div><p class="rc-stage-t">' + s.t + '</p>' + list(s.items) + '</div></li>'
    })
    html += '</ol>'

    html += '<div class="rc-result-cols"><div><h4>Documents to start preparing</h4>' + list(p.docs) + '</div>'
    html += '<div><h4>Decisions to make early</h4>' + list(p.decisions) + '</div></div>'

    html += '<p class="rc-sector-note"><strong>About your sector:</strong> ' + esc(SECTOR_NOTES[a.industry]) + '</p>'

    html += '<h4>How we can help</h4><ul class="rc-svc">'
    p.services.forEach(function (s) { html += '<li><a href="' + s[1] + '">' + esc(s[0]) + '</a></li>' })
    html += '</ul>'

    html += '<div class="rc-result-cta"><p>Send this plan to our team and we will confirm the current requirements for your situation, free of charge.</p><div class="rc-btn-row">'
    html += '<a class="rc-btn-gold" target="_blank" rel="noopener noreferrer" href="' + esc(wa) + '"><span>Send my plan on WhatsApp</span></a>'
    html += '<a class="rc-btn-outline" href="' + esc(contact) + '"><span>Send by email instead</span></a>'
    html += '<button type="button" class="rc-btn-outline" id="rc-print"><span>Save as PDF</span></button>'
    html += '<button type="button" class="rc-btn-link" id="rc-restart">Start again</button>'
    html += '</div></div>'

    form.hidden = true
    root.querySelector('.rc-planner-top').hidden = true
    result.innerHTML = html
    result.hidden = false
    result.classList.add('fade-in')
    result.focus({ preventScroll: true })
    root.scrollIntoView({ behavior: 'smooth', block: 'start' })

    document.getElementById('rc-print').addEventListener('click', function () { window.print() })
    var waBtn = result.querySelector('a.rc-btn-gold')
    if (waBtn) waBtn.addEventListener('click', function () {
      if (window.RC_saveToSheet) window.RC_saveToSheet({ source: 'Setup Planner (WhatsApp)', service: p.services.map(function (s) { return s[0] }).join(', '), message: text })
    })
    document.getElementById('rc-restart').addEventListener('click', function () {
      form.reset()
      result.hidden = true
      form.hidden = false
      root.querySelector('.rc-planner-top').hidden = false
      show(0)
      focusStep()
    })
  }

  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1) }

  show(0)
})()
