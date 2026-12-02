/* BioOlympian sign-up flow.
   Shown when the site opens until someone completes it. One question per page,
   with progress, Back and Continue. The profile is kept in this browser's
   localStorage only: the site has no server, so nothing is sent anywhere. */
(function () {
  'use strict';

  const STORAGE_KEY = 'bioolympian-profile';

  const STEPS = [
    {
      key: 'name',
      title: 'What should we call you?',
      help: 'Your first name is fine.',
      type: 'text',
      autocomplete: 'name',
      placeholder: 'e.g. Sam Rivera',
      validate: v => (v.trim().length >= 1 ? '' : 'Enter your name to continue.')
    },
    {
      key: 'email',
      title: 'What’s your email?',
      help: 'We use it to keep your study profile together.',
      type: 'email',
      autocomplete: 'email',
      inputmode: 'email',
      placeholder: 'you@example.com',
      validate: v => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter an email address like name@example.com.')
    },
    {
      key: 'phone',
      title: 'What’s your phone number?',
      help: 'Include your country code if you’re outside the US.',
      type: 'tel',
      autocomplete: 'tel',
      inputmode: 'tel',
      placeholder: '(555) 123-4567',
      validate: v => {
        if (/[^\d\s()+.\-]/.test(v)) return 'Use only digits, spaces, brackets, dashes or a leading +.';
        const digits = v.replace(/\D/g, '');
        return digits.length >= 7 && digits.length <= 15 ? '' : 'Enter a phone number with 7 to 15 digits.';
      }
    },
    {
      key: 'age',
      title: 'How old are you?',
      help: 'This helps us pitch explanations at the right level.',
      type: 'number',
      inputmode: 'numeric',
      min: 8,
      max: 100,
      placeholder: 'Age in years',
      validate: v => {
        const n = Number(v);
        if (v.trim() === '' || !Number.isInteger(n)) return 'Enter your age as a whole number.';
        return n >= 8 && n <= 100 ? '' : 'Enter an age between 8 and 100.';
      }
    },
    {
      key: 'level',
      title: 'Where are you in your learning?',
      help: 'Pick the one that fits best.',
      type: 'choice',
      options: [
        ['middle', 'Middle school', 'Science Olympiad Division B'],
        ['high', 'High school', 'Science Olympiad Division C'],
        ['college', 'College or university', 'Pre-med, biology and related courses'],
        ['coach', 'Teacher or coach', 'Preparing a team or a class'],
        ['independent', 'Learning on my own', 'Just curious about how the body works']
      ],
      validate: v => (v ? '' : 'Choose an option to continue.')
    },
    {
      key: 'goals',
      title: 'What are you preparing for?',
      help: 'Pick every competition or exam you’re working toward. We’ll shape BioOlympian around them.',
      type: 'multi',
      options: [
        ['scioly', 'Science Olympiad', 'Anatomy & Physiology and other life science events'],
        ['usabo', 'USA Biology Olympiad (USABO)', 'Open Exam, Semifinal and National Finals'],
        ['ibo', 'International Biology Olympiad (IBO)', 'Or another national biology olympiad'],
        ['isef', 'ISEF or a science fair', 'A research project in biology or medicine'],
        ['brainbee', 'Brain Bee', 'Neuroscience competition'],
        ['hosa', 'HOSA', 'Health science competitive events'],
        ['apbio', 'AP or IB Biology', 'A course and its exam'],
        ['mcat', 'MCAT or pre-med courses', 'Biology and physiology for medicine'],
        ['learning', 'Not competing, just learning', 'Biology for its own sake'],
        ['other', 'Something else', 'Tell us what you want to study']
      ],
      validate: (v, d) => {
        if (!v.length) return 'Choose at least one option to continue.';
        if (v.includes('other') && !(d.goalOther || '').trim()) return 'Tell us what you want to study, or untick “Something else”.';
        return '';
      }
    },
    {
      key: 'source',
      title: 'How did you find BioOlympian?',
      help: 'Thanks, this helps us reach more students.',
      type: 'choice',
      options: [
        ['friend', 'A friend or teammate'],
        ['teacher', 'A teacher or coach'],
        ['search', 'Search engine'],
        ['social', 'Social media'],
        ['event', 'A Science Olympiad event'],
        ['other', 'Somewhere else']
      ],
      validate: v => (v ? '' : 'Choose an option to continue.')
    }
  ];

  let step = 0;
  let editing = false;
  let data = {};
  let root, form, body, backBtn, nextBtn, counter, bar, lastFocus;

  function loadProfile() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch (e) { return null; }
  }
  function saveProfile(p) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) { /* storage blocked: keep going */ }
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function firstName(name) { return (name || '').trim().split(/\s+/)[0] || ''; }
  function initials(name) {
    const parts = (name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'BO';
    return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }

  function build() {
    root = document.createElement('div');
    root.className = 'onboard';
    root.id = 'onboard';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-labelledby', 'onboardTitle');
    root.innerHTML =
      '<div class="onboard-inner">' +
        '<div class="onboard-top">' +
          '<span class="brand"><span class="brand-mark" aria-hidden="true"></span><span>bio<em>olympian</em></span></span>' +
          '<span class="onboard-count" id="onboardCount" aria-live="polite"></span>' +
          '<button type="button" class="onboard-close" id="onboardClose" hidden>Cancel</button>' +
        '</div>' +
        '<div class="onboard-progress" style="grid-template-columns:repeat(' + STEPS.length + ',1fr)" role="progressbar" aria-label="Sign-up progress" aria-valuemin="1" aria-valuemax="' + STEPS.length + '">' +
          STEPS.map(() => '<span></span>').join('') +
        '</div>' +
        '<form class="onboard-form" id="onboardForm" novalidate>' +
          '<div class="onboard-body" id="onboardBody"></div>' +
          '<div class="onboard-actions">' +
            '<button type="button" class="onboard-back" id="onboardBack">Back</button>' +
            '<button type="submit" class="onboard-next" id="onboardNext">Continue</button>' +
          '</div>' +
        '</form>' +
        '<p class="onboard-privacy">Your answers are saved in this browser only.</p>' +
      '</div>';
    document.body.appendChild(root);
    form = root.querySelector('#onboardForm');
    body = root.querySelector('#onboardBody');
    backBtn = root.querySelector('#onboardBack');
    nextBtn = root.querySelector('#onboardNext');
    counter = root.querySelector('#onboardCount');
    bar = root.querySelector('.onboard-progress');

    form.addEventListener('submit', e => { e.preventDefault(); next(); });
    backBtn.addEventListener('click', back);
    root.querySelector('#onboardClose').addEventListener('click', close);
    root.addEventListener('keydown', e => {
      if (e.key === 'Escape' && editing) { e.preventDefault(); close(); }
      if (e.key === 'Tab') trapFocus(e);
    });
  }

  function trapFocus(e) {
    const items = [...root.querySelectorAll('button:not([hidden]):not([disabled]),input,[tabindex]:not([tabindex="-1"])')]
      .filter(el => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function currentValue() {
    const s = STEPS[step];
    if (s.type === 'choice') {
      const picked = form.querySelector('input[name="' + s.key + '"]:checked');
      return picked ? picked.value : '';
    }
    if (s.type === 'multi') {
      return [...form.querySelectorAll('input[name="' + s.key + '"]:checked')].map(i => i.value);
    }
    return form.querySelector('#onboardInput').value;
  }

  function renderStep(direction) {
    const s = STEPS[step];
    const value = data[s.key] || '';
    let field;
    if (s.type === 'choice') {
      field = '<div class="onboard-choices' + (s.options.some(o => o[2]) ? ' has-detail' : '') + '" role="radiogroup" aria-labelledby="onboardTitle" aria-describedby="onboardHelp onboardError">' +
        s.options.map(([val, label, detail]) =>
          '<label class="onboard-choice"><input type="radio" name="' + s.key + '" value="' + val + '"' + (value === val ? ' checked' : '') + '>' +
          '<span><b>' + esc(label) + '</b>' + (detail ? '<small>' + esc(detail) + '</small>' : '') + '</span></label>'
        ).join('') + '</div>';
    } else if (s.type === 'multi') {
      const chosen = Array.isArray(value) ? value : [];
      field = '<fieldset class="onboard-choices onboard-multi" aria-describedby="onboardHelp onboardError"><legend class="sr-only">' + esc(s.title) + '</legend>' +
        s.options.map(([val, label, detail]) =>
          '<label class="onboard-choice is-check"><input type="checkbox" name="' + s.key + '" value="' + val + '"' + (chosen.includes(val) ? ' checked' : '') + '>' +
          '<span><b>' + esc(label) + '</b>' + (detail ? '<small>' + esc(detail) + '</small>' : '') + '</span></label>'
        ).join('') +
        '<div class="onboard-other"' + (chosen.includes('other') ? '' : ' hidden') + '>' +
          '<label for="onboardOther">What do you want to study?</label>' +
          '<input class="onboard-input" id="onboardOther" type="text" maxlength="120" placeholder="e.g. genetics, the heart, how vaccines work" value="' + esc(data.goalOther || '') + '">' +
        '</div></fieldset>';
    } else {
      field = '<input class="onboard-input" id="onboardInput" name="' + s.key + '" type="' + s.type + '"' +
        (s.autocomplete ? ' autocomplete="' + s.autocomplete + '"' : '') +
        (s.inputmode ? ' inputmode="' + s.inputmode + '"' : '') +
        (s.min != null ? ' min="' + s.min + '" max="' + s.max + '"' : '') +
        ' placeholder="' + esc(s.placeholder || '') + '" value="' + esc(value) + '"' +
        ' aria-labelledby="onboardTitle" aria-describedby="onboardHelp onboardError" required>';
    }
    body.innerHTML =
      '<div class="onboard-step' + (direction ? ' enter-' + direction : '') + '">' +
        '<h1 id="onboardTitle">' + esc(s.title) + '</h1>' +
        '<p class="onboard-help" id="onboardHelp">' + esc(s.help) + '</p>' +
        field +
        '<p class="onboard-error" id="onboardError" role="alert"></p>' +
      '</div>';

    counter.textContent = 'Step ' + (step + 1) + ' of ' + STEPS.length;
    bar.setAttribute('aria-valuenow', String(step + 1));
    bar.setAttribute('aria-valuetext', 'Step ' + (step + 1) + ' of ' + STEPS.length);
    [...bar.children].forEach((seg, i) => {
      seg.className = i < step ? 'done' : i === step ? 'current' : '';
    });
    backBtn.hidden = step === 0;
    nextBtn.textContent = step === STEPS.length - 1 ? (editing ? 'Save changes' : 'Finish sign-up') : 'Continue';

    const input = body.querySelector('#onboardInput');
    if (input) {
      input.addEventListener('input', clearError);
      input.focus();
      if (s.type !== 'number' && s.type !== 'email') input.setSelectionRange(input.value.length, input.value.length);
    } else {
      body.querySelectorAll('input[type="radio"],input[type="checkbox"]').forEach(r => r.addEventListener('change', clearError));
      const other = body.querySelector('.onboard-other');
      const otherBox = body.querySelector('input[value="other"]');
      if (other && otherBox) {
        otherBox.addEventListener('change', () => {
          other.hidden = !otherBox.checked;
          if (otherBox.checked) body.querySelector('#onboardOther').focus();
        });
        body.querySelector('#onboardOther').addEventListener('input', clearError);
      }
      (body.querySelector('input:checked') || body.querySelector('input[type="radio"],input[type="checkbox"]')).focus();
    }
  }

  function clearError() {
    const err = body.querySelector('#onboardError');
    if (err && err.textContent) { err.textContent = ''; body.querySelector('.onboard-step').classList.remove('invalid'); }
  }

  function next() {
    const s = STEPS[step];
    const value = currentValue();
    if (s.type === 'multi') {
      const other = body.querySelector('#onboardOther');
      data.goalOther = other && value.includes('other') ? other.value.trim() : '';
    }
    const problem = s.validate(value, data);
    if (problem) {
      body.querySelector('#onboardError').textContent = problem;
      body.querySelector('.onboard-step').classList.add('invalid');
      const input = body.querySelector('#onboardInput');
      if (input) input.setAttribute('aria-invalid', 'true');
      return;
    }
    data[s.key] = s.type === 'number' ? String(Number(value)) : Array.isArray(value) ? value : value.trim();
    if (step < STEPS.length - 1) { step++; renderStep('forward'); }
    else finish();
  }

  function back() {
    if (step === 0) return;
    const s = STEPS[step];
    const value = currentValue();
    if (Array.isArray(value)) {
      data[s.key] = value;
      const other = body.querySelector('#onboardOther');
      if (other) data.goalOther = other.value.trim();
    } else if (value) data[s.key] = value.trim();
    step--;
    renderStep('back');
  }

  function finish() {
    const existing = loadProfile();
    const profile = Object.assign({}, data, {
      createdAt: existing && existing.createdAt ? existing.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    saveProfile(profile);
    applyProfile(profile);
    document.dispatchEvent(new CustomEvent('bioolympian:profile', { detail: profile }));
    if (editing) { close(); toast('Profile saved'); return; }

    const name = firstName(profile.name);
    counter.textContent = 'All set';
    [...bar.children].forEach(seg => { seg.className = 'done'; });
    bar.setAttribute('aria-valuenow', String(STEPS.length));
    bar.setAttribute('aria-valuetext', 'Sign-up complete');
    backBtn.hidden = true;
    nextBtn.hidden = true;
    body.innerHTML =
      '<div class="onboard-step onboard-done enter-forward">' +
        '<h1 id="onboardTitle">Welcome, ' + esc(name) + '.</h1>' +
        '<p class="onboard-help">' + esc(doneMessage(profile)) + '</p>' +
        '<div class="onboard-done-actions">' +
          '<button type="button" class="onboard-next" data-go="event">See your plan</button>' +
          '<button type="button" class="onboard-back" data-go="explore">Open the 3D atlas</button>' +
        '</div>' +
      '</div>';
    body.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
      close();
      location.hash = '#' + b.dataset.go;
    }));
    body.querySelector('[data-go]').focus();
  }

  function doneMessage(profile) {
    const P = window.bioPersonalize;
    if (!P) return 'Your study space is ready.';
    const plan = P.describe(profile);
    return 'We’ve set BioOlympian to ' + plan.tierName.toLowerCase() + ' difficulty and built your plan around ' + plan.trackList + '. You can change this anytime from your profile.';
  }

  function open(isEdit) {
    if (!root) build();
    editing = !!isEdit;
    const existing = loadProfile();
    data = editing && existing ? Object.assign({}, existing) : {};
    step = 0;
    lastFocus = document.activeElement;
    root.querySelector('#onboardClose').hidden = !editing;
    nextBtn.hidden = false;
    root.classList.add('open');
    document.documentElement.classList.add('onboard-open');
    renderStep();
  }

  function close() {
    root.classList.remove('open');
    document.documentElement.classList.remove('onboard-open', 'needs-signup');
    if (lastFocus && lastFocus.focus && lastFocus !== document.body) lastFocus.focus();
  }

  function toast(text) {
    const t = document.querySelector('#toast') || document.querySelector('.toast');
    if (!t) return;
    t.textContent = text;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2200);
  }

  function applyProfile(p) {
    const chipName = document.querySelector('#profileName');
    const avatar = document.querySelector('#profileAvatar');
    const greeting = document.querySelector('#heroGreeting');
    if (!p) return;
    if (chipName) chipName.textContent = firstName(p.name) || 'Your profile';
    if (avatar) avatar.textContent = initials(p.name);
    if (greeting && firstName(p.name)) greeting.textContent = 'Welcome back, ' + firstName(p.name) + '.';
  }

  function init() {
    const chip = document.querySelector('#profileChip');
    if (chip) chip.addEventListener('click', () => open(!!loadProfile()));
    const profile = loadProfile();
    if (profile && profile.name && profile.email) applyProfile(profile);
    else open(false);
  }

  window.bioOnboarding = { open: () => open(!!loadProfile()), reset: () => { localStorage.removeItem(STORAGE_KEY); open(false); } };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
