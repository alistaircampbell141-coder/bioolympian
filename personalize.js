/* BioOlympian personalization.
   Reads the sign-up profile (level of learning, age, competitions, study goal)
   and reshapes the site around it: difficulty tier, hero, the plan tab,
   study roadmap, practice defaults, which questions are drawn, how deep the
   organ guides open, and which body system the atlas starts on.
   Everything runs in the browser from localStorage; nothing is sent anywhere. */
(function () {
  'use strict';

  const PROFILE_KEY = 'bioolympian-profile';
  const TIER_KEY = 'bioolympian-tier-override';

  /* ---------- difficulty tiers ---------- */
  const TIERS = {
    foundation: {
      name: 'Foundations',
      short: 'Start with what each organ does and why, in plain words.',
      lede: 'Start with the big picture: what each organ does, how it connects to the others, and the key words you need. Explanations stay short and the questions check understanding, not trivia.',
      practice: 'Short rounds of core questions with clear explanations. Get these right and you’re ready to move up a level.',
      quizLength: '5',
      guideNote: 'Showing the essentials. Switch to Core or Advanced above the atlas to see microanatomy, disease mechanisms and competition detail.'
    },
    core: {
      name: 'Core',
      short: 'Mechanisms, connections between systems and exam-style questions.',
      lede: 'Learn each system as a set of mechanisms you can explain: structure, function, regulation and what goes wrong. Practice mixes recall with applied, exam-style questions.',
      practice: 'Mechanism-based questions across your systems, mixed with applied problems. Use sprints and recall cards to lock it in.',
      quizLength: '10',
      guideNote: ''
    },
    advanced: {
      name: 'Advanced',
      short: 'Clinical reasoning, data interpretation and competition-level depth.',
      lede: 'Go past definitions to reasoning: predict what happens when a mechanism fails, interpret data, and connect systems the way olympiad and pre-med exams expect.',
      practice: 'Longer rounds weighted toward clinical reasoning and data-style questions. Expect distractors that test whether you really know the mechanism.',
      quizLength: '20',
      guideNote: ''
    }
  };
  const TIER_ORDER = ['foundation', 'core', 'advanced'];

  /* ---------- goals: competitions, exams and study aims ---------- */
  const GOALS = {
    scioly: {
      name: 'Science Olympiad',
      nav: '2027 Event',
      system: 'respiratory',
      scope: 'event',
      focusTitle: '2027 event systems',
      focus: [['Respiratory', { system: 'respiratory' }], ['Digestive', { system: 'digestive' }], ['Immune', { system: 'immune' }]]
    },
    usabo: {
      name: 'USABO',
      nav: 'USABO prep',
      system: 'circulatory',
      scope: 'all',
      focusTitle: 'USABO focus here',
      focus: [['Animal anatomy & physiology', { tab: 'study' }], ['Clinical reasoning', { quiz: 'case' }], ['Data and graphs', { process: 'spirometry' }]],
      summary: 'The USA Biology Olympiad runs from the Open Exam to the Semifinal and National Finals. Animal anatomy and physiology is one of its largest sections, alongside cell biology, genetics and evolution, plant biology, ecology and biosystematics.',
      covers: 'BioOlympian covers the animal anatomy and physiology section in depth: every body system, mechanisms, disease reasoning and data-style questions. Use a full textbook such as Campbell Biology for cell biology, genetics, plants and ecology.',
      links: [['USABO official site', 'https://www.usabo-trc.org/']],
      roadmap: [
        ['Every system, not just three', 'Work through all eleven atlas systems. USABO draws on the whole animal body, so give nervous, endocrine, urinary and circulatory the same care as the rest.', 'Open the atlas', { tab: 'explore' }],
        ['Regulation and feedback', 'For each hormone or reflex, name the sensor, control centre, effector and the variable it protects. USABO questions often hinge on predicting a feedback response.', 'Search “homeostasis”', { glossary: 'homeostasis' }],
        ['Reason from mechanism', 'Clinical cases train the move USABO rewards: given a change, predict every downstream effect.', 'Start clinical cases', { quiz: 'case' }],
        ['Interpret experiments', 'Practise reading pressure–volume loops, dissociation curves and spirometry traces. Semifinal questions are often built around data.', 'Open spirometry walkthrough', { process: 'spirometry' }],
        ['Timed mixed rounds', 'Run 20-question rounds across all systems under time, then rework every miss.', 'Start a 20-question round', { quiz: 'study' }]
      ]
    },
    ibo: {
      name: 'Biology Olympiad',
      nav: 'Olympiad prep',
      system: 'circulatory',
      scope: 'all',
      focusTitle: 'Olympiad focus here',
      focus: [['Animal physiology', { tab: 'study' }], ['Clinical reasoning', { quiz: 'case' }], ['Mechanism walkthroughs', { tab: 'processes' }]],
      summary: 'The International Biology Olympiad and the national olympiads that feed it test theory and practical skills across cell biology, plants, animal anatomy and physiology, genetics, ecology and evolution.',
      covers: 'BioOlympian covers animal anatomy and physiology at olympiad depth. Pair it with your national olympiad’s syllabus and past papers for the other areas and for practical tasks.',
      links: [['IBO official site', 'https://www.ibo-info.org/']],
      roadmap: [
        ['Whole-body coverage', 'Study all eleven systems in the atlas and read each complete structure guide, including microanatomy and disease mechanisms.', 'Open the atlas', { tab: 'explore' }],
        ['Mechanisms in motion', 'Use the process walkthroughs to explain each pathway step by step without notes.', 'Browse processes', { tab: 'processes' }],
        ['Reasoning under pressure', 'Clinical cases and data questions mirror olympiad theory papers.', 'Start clinical cases', { quiz: 'case' }],
        ['Spaced recall', 'Run recall cards daily so facts are instant and your exam time goes to reasoning.', 'Start recall cards', { flash: true }]
      ]
    },
    isef: {
      name: 'ISEF and science fairs',
      nav: 'Research plan',
      system: 'circulatory',
      scope: 'all',
      focusTitle: 'For your project',
      focus: [['Background research', { tab: 'library' }], ['How processes work', { tab: 'processes' }], ['Reading data', { process: 'spirometry' }]],
      summary: 'Regeneron ISEF and the regional fairs that lead to it judge original research: a clear question, a sound method, careful data and an honest conclusion.',
      covers: 'BioOlympian helps with the background: understanding the system your project touches, the vocabulary judges will expect, and how to read physiological data. Your fair’s rules decide what research is allowed, especially work involving people or animals.',
      links: [['Regeneron ISEF', 'https://www.societyforscience.org/isef/']],
      roadmap: [
        ['Pick a system you care about', 'Explore the atlas and note questions that make you curious. Good projects start from a specific “why” or “what if”.', 'Open the atlas', { tab: 'explore' }],
        ['Learn the mechanism', 'Read the complete structure guide and process walkthroughs for that system so your hypothesis rests on real physiology.', 'Browse processes', { tab: 'processes' }],
        ['Speak the language', 'Use the glossary so your write-up and judge interview use precise terms.', 'Open the glossary', { tab: 'library' }],
        ['Check your understanding', 'Answer questions on your system to find gaps before judges do.', 'Start a round', { quiz: 'study' }]
      ]
    },
    brainbee: {
      name: 'Brain Bee',
      nav: 'Brain Bee prep',
      system: 'nervous',
      scope: 'all',
      focusTitle: 'Brain Bee focus here',
      focus: [['Nervous system atlas', { system: 'nervous' }], ['Action potentials', { glossary: 'action potential' }], ['Endocrine links', { system: 'endocrine' }]],
      summary: 'The Brain Bee is a neuroscience competition for students, with rounds on brain anatomy, how neurons signal, and neurological conditions.',
      covers: 'BioOlympian’s nervous and endocrine views, structure guides and glossary cover the anatomy and signalling basics. Use your Brain Bee’s recommended reading for specific conditions and brain regions.',
      links: [['International Brain Bee', 'https://www.thebrainbee.org/']],
      roadmap: [
        ['Map the nervous system', 'Start the atlas on the nervous system and learn each structure’s position and job.', 'Open nervous system', { system: 'nervous' }],
        ['How neurons signal', 'Learn membrane potential, action potentials and synapses until you can draw them.', 'Search “action potential”', { glossary: 'action potential' }],
        ['Brain and hormones', 'Connect the hypothalamus and pituitary to the endocrine system.', 'Open endocrine system', { system: 'endocrine' }],
        ['Test yourself', 'Use mixed rounds and recall cards to keep anatomy terms fresh.', 'Start recall cards', { flash: true }]
      ]
    },
    hosa: {
      name: 'HOSA',
      nav: 'HOSA prep',
      system: 'circulatory',
      scope: 'all',
      focusTitle: 'HOSA focus here',
      focus: [['Medical terms', { tab: 'library' }], ['Disease mechanisms', { quiz: 'case' }], ['Body systems', { tab: 'explore' }]],
      summary: 'HOSA’s health science events test medical terminology, how the body works and what happens in disease, often in timed written tests.',
      covers: 'BioOlympian covers anatomy, physiology, pathophysiology reasoning and key vocabulary across every body system. Check your event’s guidelines for its exact reference list.',
      links: [['HOSA official site', 'https://hosa.org/']],
      roadmap: [
        ['Terms first', 'Build vocabulary with the glossary and organ names. Many HOSA questions turn on precise terms.', 'Open the glossary', { tab: 'library' }],
        ['Every body system', 'Walk the atlas system by system and learn each organ’s job.', 'Open the atlas', { tab: 'explore' }],
        ['Health and disease', 'Clinical cases show how a change in one tissue causes symptoms elsewhere.', 'Start clinical cases', { quiz: 'case' }],
        ['Timed practice', 'Sprints build the speed timed tests demand.', 'Start a 5-minute sprint', { quiz: 'sprint' }]
      ]
    },
    apbio: {
      name: 'AP or IB Biology',
      nav: 'Course plan',
      system: 'respiratory',
      scope: 'all',
      focusTitle: 'Course links here',
      focus: [['Cell signalling in the body', { system: 'endocrine' }], ['Feedback loops', { glossary: 'negative feedback' }], ['Immune response', { system: 'immune' }]],
      summary: 'AP and IB Biology cover cells, energy, genetics, evolution and ecology, with physiology appearing through cell communication, feedback, the immune response and the nervous system.',
      covers: 'BioOlympian gives you the whole-organism side of the course: how signalling, feedback and the immune response actually play out in the body. Use your course framework for the cell and molecular units.',
      links: [['AP Students (College Board)', 'https://apstudents.collegeboard.org/'], ['IB Diploma Programme', 'https://www.ibo.org/programmes/diploma-programme/']],
      roadmap: [
        ['Feedback and homeostasis', 'Learn negative and positive feedback with real examples from the body. This shows up in free-response questions.', 'Search “negative feedback”', { glossary: 'negative feedback' }],
        ['Cell communication', 'Follow hormones and nerve signals from signal to response using the endocrine and nervous views.', 'Open endocrine system', { system: 'endocrine' }],
        ['The immune response', 'Trace antigen presentation, B and T cells, and memory.', 'Open immune system', { system: 'immune' }],
        ['Exam-style practice', 'Mixed rounds with explanations help you write precise answers.', 'Start a round', { quiz: 'study' }]
      ]
    },
    mcat: {
      name: 'MCAT and pre-med',
      nav: 'Pre-med plan',
      system: 'circulatory',
      scope: 'all',
      focusTitle: 'Pre-med focus here',
      focus: [['Organ physiology', { tab: 'explore' }], ['Clinical reasoning', { quiz: 'case' }], ['Data and graphs', { process: 'spirometry' }]],
      summary: 'The MCAT’s Biological and Biochemical Foundations section expects you to apply organ-system physiology to passages and experimental data. Pre-med physiology courses test the same mechanisms.',
      covers: 'BioOlympian covers organ-system anatomy and physiology with clinical reasoning. Use AAMC materials for biochemistry, passage practice and full-length exams.',
      links: [['AAMC: the MCAT exam', 'https://students-residents.aamc.org/']],
      roadmap: [
        ['Systems at depth', 'Read each complete structure guide, including microanatomy and disease mechanisms.', 'Open the atlas', { tab: 'explore' }],
        ['Clinical reasoning', 'Work cases until you can predict downstream changes without hints.', 'Start clinical cases', { quiz: 'case' }],
        ['Experimental data', 'Practise reading traces and curves as you would in a passage.', 'Open spirometry walkthrough', { process: 'spirometry' }],
        ['Spaced recall', 'Daily recall cards keep high-yield facts ready.', 'Start recall cards', { flash: true }]
      ]
    },
    learning: {
      name: 'learning biology',
      nav: 'Your plan',
      system: 'respiratory',
      scope: 'all',
      focusTitle: 'Good places to start',
      focus: [['Explore the 3D body', { tab: 'explore' }], ['How breathing works', { system: 'respiratory' }], ['Key words', { tab: 'library' }]],
      summary: 'No exam, no deadline: just how living things work. Follow whatever catches your interest.',
      covers: 'Start with the 3D atlas, open any organ that looks interesting, then follow its processes. Practice rounds are there when you want to check what stuck.',
      links: [['OpenStax Biology 2e (free textbook)', 'https://openstax.org/details/books/biology-2e']],
      roadmap: [
        ['Explore', 'Turn the body in 3D and click any structure to read what it does.', 'Open the atlas', { tab: 'explore' }],
        ['Follow a process', 'Pick a walkthrough, like a breath or a meal, and follow it step by step.', 'Browse processes', { tab: 'processes' }],
        ['Learn the words', 'Look up any unfamiliar term in the glossary.', 'Open the glossary', { tab: 'library' }],
        ['Check what stuck', 'Try a short practice round.', 'Start a round', { quiz: 'study' }]
      ]
    },
    other: {
      name: 'your own goal',
      nav: 'Your plan',
      system: 'respiratory',
      scope: 'all',
      focusTitle: 'Your goal',
      focus: [],
      summary: '',
      covers: 'Here’s where your topic shows up on BioOlympian. Search results open in the right section.',
      links: [['OpenStax Biology 2e (free textbook)', 'https://openstax.org/details/books/biology-2e']],
      roadmap: []
    }
  };
  const GOAL_PRIORITY = ['scioly', 'usabo', 'ibo', 'mcat', 'hosa', 'brainbee', 'apbio', 'isef', 'other', 'learning'];

  /* Foundation roadmap: plain-language path used for every goal at that tier. */
  const FOUNDATION_ROADMAP = [
    ['Meet the body systems', 'There are eleven organ systems. Learn the name and main job of each one before going deeper.', 'Open the atlas', { tab: 'explore' }],
    ['Follow one breath', 'Air goes in, oxygen goes to the blood, carbon dioxide comes out. Learn each stop on the way.', 'Open respiratory system', { system: 'respiratory' }],
    ['Follow one meal', 'Food is broken down, absorbed and used. Learn which organ does which part.', 'Open digestive system', { system: 'digestive' }],
    ['How the body defends itself', 'Skin, white blood cells and antibodies work as layers of defence.', 'Open immune system', { system: 'immune' }],
    ['Learn the key words', 'Words like diffusion, homeostasis and enzyme come up everywhere. Learn them early.', 'Open the glossary', { tab: 'library' }],
    ['Explain it back', 'Try a short round. If you can explain why an answer is right, you’ve got it.', 'Start a 5-question round', { quiz: 'study' }]
  ];

  /* ---------- profile helpers ---------- */
  function loadProfile() {
    try { return JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null'); } catch (e) { return null; }
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function goalsOf(p) {
    const g = (p && Array.isArray(p.goals) && p.goals.length) ? p.goals.filter(k => GOALS[k]) : ['learning'];
    return GOAL_PRIORITY.filter(k => g.includes(k));
  }
  function baseTier(p) {
    if (!p) return 'core';
    const age = Number(p.age) || 0;
    let tier;
    switch (p.level) {
      case 'middle': tier = 'foundation'; break;
      case 'high': tier = 'core'; break;
      case 'college': case 'coach': tier = 'advanced'; break;
      default: tier = age && age < 14 ? 'foundation' : 'core';
    }
    const goals = goalsOf(p);
    const atLeast = t => { if (TIER_ORDER.indexOf(tier) < TIER_ORDER.indexOf(t)) tier = t; };
    if (goals.some(g => g === 'usabo' || g === 'ibo' || g === 'mcat')) atLeast(p.level === 'middle' ? 'core' : 'advanced');
    if (goals.some(g => g === 'hosa' || g === 'apbio')) atLeast('core');
    return tier;
  }
  function tierOf(p) {
    const o = localStorage.getItem(TIER_KEY);
    return TIERS[o] ? o : baseTier(p);
  }
  function listNames(goals, p) {
    const names = goals.map(g => g === 'other' && p && p.goalOther ? p.goalOther : GOALS[g].name);
    if (names.length <= 1) return names[0] || 'learning biology';
    return names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
  }
  function describe(p) {
    const goals = goalsOf(p);
    const tier = tierOf(p);
    return { tier, tierName: TIERS[tier].name, goals, primary: goals[0], trackList: listNames(goals, p) };
  }

  /* ---------- actions used by plan buttons ---------- */
  function actionAttrs(a) {
    if (!a) return '';
    return ' data-act="' + esc(JSON.stringify(a)) + '"';
  }
  function runAction(a) {
    const show = t => window.bioShowTab && window.bioShowTab(t);
    if (a.tab) { location.hash = '#' + a.tab; return; }
    if (a.system) {
      const pill = document.querySelector('.pill[data-system="' + a.system + '"]');
      location.hash = '#explore'; show('explore');
      if (pill) pill.click();
      return;
    }
    if (a.process) { location.hash = '#processes'; show('processes'); fillSearch('#processSearch', a.process); return; }
    if (a.glossary) { location.hash = '#library'; show('library'); fillSearch('#glossarySearch', a.glossary); return; }
    if (a.quiz) {
      const id = { study: '#openQuiz', sprint: '#sprintQuiz', case: '#caseQuiz' }[a.quiz];
      const btn = document.querySelector(id);
      if (btn) btn.click();
      return;
    }
    if (a.flash) { const b = document.querySelector('#flashcardQuiz'); if (b) b.click(); }
  }
  function fillSearch(sel, text) {
    const input = document.querySelector(sel);
    if (!input) return;
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  }
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    e.preventDefault();
    try { runAction(JSON.parse(el.dataset.act)); } catch (err) { /* ignore malformed */ }
  });

  /* ---------- rendering ---------- */
  let originalRoadmap = null;
  let originalStudyHead = null;
  let originalPracticeCopy = null;

  function roadCard(i, [title, text, cta, act]) {
    return '<article class="road-card"><span class="num">' + String(i + 1).padStart(2, '0') + ' ' + esc(title) + '</span>' +
      '<p>' + esc(text) + '</p>' + (cta ? '<button type="button" class="road-act"' + actionAttrs(act) + '>' + esc(cta) + '</button>' : '') + '</article>';
  }

  function otherRoadmap(p) {
    const topic = (p.goalOther || 'your topic').trim();
    return [
      ['Find it in the body', 'Look for “' + topic + '” in the atlas. Click structures near it and read their field notes.', 'Open the atlas', { tab: 'explore' }],
      ['See it in action', 'Search the process walkthroughs for your topic.', 'Search processes', { process: topic }],
      ['Learn the vocabulary', 'Search the glossary for the terms that go with it.', 'Search the glossary', { glossary: topic }],
      ['Check your understanding', 'Run a short mixed round and read every explanation.', 'Start a round', { quiz: 'study' }]
    ];
  }

  function hubBlock(key, p, tier) {
    const g = GOALS[key];
    if (key === 'other') {
      const topic = (p.goalOther || '').trim();
      return '<article class="hub-goal"><h3>' + esc(topic || 'Your own goal') + '</h3>' +
        '<p>' + esc(g.covers) + '</p>' +
        '<div class="hub-actions">' +
          '<button type="button" class="road-act"' + actionAttrs({ process: topic }) + '>Search processes</button>' +
          '<button type="button" class="road-act"' + actionAttrs({ glossary: topic }) + '>Search the glossary</button>' +
          '<button type="button" class="road-act"' + actionAttrs({ tab: 'explore' }) + '>Open the atlas</button>' +
        '</div>' +
        '<p class="hub-links">' + g.links.map(([l, u]) => '<a href="' + u + '" target="_blank" rel="noopener">' + esc(l) + ' ↗</a>').join('') + '</p></article>';
    }
    return '<article class="hub-goal"><h3>' + esc(g.name.charAt(0).toUpperCase() + g.name.slice(1)) + '</h3>' +
      '<p>' + esc(g.summary) + '</p><p>' + esc(g.covers) + '</p>' +
      '<div class="hub-actions">' + g.focus.map(([label, act]) => '<button type="button" class="road-act"' + actionAttrs(act) + '>' + esc(label) + '</button>').join('') + '</div>' +
      '<p class="hub-links">' + g.links.map(([l, u]) => '<a href="' + u + '" target="_blank" rel="noopener">' + esc(l) + ' ↗</a>').join('') + '</p></article>';
  }

  function render(p) {
    if (!p) return;
    const plan = describe(p);
    const tier = plan.tier;
    const T = TIERS[tier];
    const primary = GOALS[plan.primary];
    const isScioly = plan.goals.includes('scioly');
    const root = document.documentElement;

    TIER_ORDER.forEach(t => root.classList.toggle('tier-' + t, t === tier));
    root.dataset.track = plan.primary;

    // hero
    const lede = document.querySelector('.hero-lede');
    if (lede) lede.textContent = T.lede;
    const focus = document.querySelector('.hero-focus');
    if (focus) {
      let items = primary.focus;
      let title = primary.focusTitle;
      if (plan.primary === 'other') {
        title = 'Your goal';
        const topic = (p.goalOther || '').trim();
        items = [[topic, { process: topic }]];
      }
      focus.setAttribute('aria-label', title);
      focus.innerHTML = '<b>' + esc(title) + '</b><ul>' +
        items.map(([label, act]) => '<li><a href="#"' + actionAttrs(act) + '>' + esc(label) + '</a></li>').join('') + '</ul>' +
        tierControl(tier);
    }

    // nav label for the plan tab
    const planLink = document.querySelector('#mainNav a[href="#event"]');
    if (planLink) planLink.textContent = primary.nav;

    // plan tab: keep the curated Science Olympiad hub, add a hub per other goal
    const eventSection = document.querySelector('#event');
    let hub = document.querySelector('#planHub');
    if (!hub && eventSection) {
      hub = document.createElement('section');
      hub.id = 'planHub';
      hub.className = 'content-section plan-hub';
      hub.dataset.tab = 'event';
      eventSection.parentNode.insertBefore(hub, eventSection);
      hub.classList.toggle('tab-hidden', eventSection.classList.contains('tab-hidden'));
    }
    if (hub) {
      const others = plan.goals.filter(g => g !== 'scioly');
      const name = (p.name || '').trim().split(/\s+/)[0];
      hub.innerHTML =
        '<div class="content-head"><div><div class="eyebrow">' + esc(T.name) + ' level</div><h2>' + esc(name ? name + '’s plan' : 'Your plan') + '</h2></div>' +
        '<p>Built from your sign-up: ' + esc(levelLabel(p.level)) + ', preparing for ' + esc(plan.trackList) + '. ' + esc(T.short) + '</p></div>' +
        (others.length ? '<div class="hub-goals">' + others.map(k => hubBlock(k, p, tier)).join('') + '</div>' : '') +
        (isScioly ? '<p class="hub-scioly-note">Your Science Olympiad event hub is below.</p>' : '');
    }
    if (eventSection) eventSection.classList.toggle('goal-hidden', !isScioly);

    // study roadmap
    const studySection = document.querySelector('#study');
    const roadmap = document.querySelector('#study .roadmap');
    const head = document.querySelector('#study .content-head');
    if (roadmap && originalRoadmap === null) originalRoadmap = roadmap.innerHTML;
    if (head && originalStudyHead === null) originalStudyHead = head.innerHTML;
    if (roadmap && head) {
      let cards = null, title, intro;
      if (tier === 'foundation') {
        cards = FOUNDATION_ROADMAP;
        title = 'Your path through the basics';
        intro = 'Six steps from “what does this organ do?” to explaining how systems work together. Do them in order.';
      } else if (plan.primary === 'scioly') {
        title = tier === 'advanced' ? 'Your Olympiad study guide: advanced' : 'Your Olympiad study guide';
        intro = tier === 'advanced'
          ? 'You’re working at the top level. Treat every stage as a reasoning exercise: predict, then check against the guides and cases.'
          : 'Build a strong base, then connect systems. Use this roadmap to turn facts into explanations you can apply to unfamiliar questions.';
      } else {
        cards = plan.primary === 'other' ? otherRoadmap(p) : primary.roadmap;
        title = 'Your ' + (plan.primary === 'other' ? 'study' : primary.name) + ' roadmap';
        intro = T.short + ' Each stage links straight to the part of BioOlympian that helps.';
      }
      head.innerHTML = '<div><h2>' + esc(title) + '</h2></div><p>' + esc(intro) + '</p>';
      roadmap.innerHTML = cards ? cards.map((c, i) => roadCard(i, c)).join('') : originalRoadmap;
      roadmap.classList.toggle('roadmap-generated', !!cards);
    }
    if (studySection) studySection.dataset.tier = tier;

    // practice defaults
    const practiceP = document.querySelector('#practice > p');
    if (practiceP) { if (originalPracticeCopy === null) originalPracticeCopy = practiceP.textContent; practiceP.textContent = T.practice; }
    const scope = document.querySelector('#quizScope');
    if (scope) {
      const eventOpt = scope.querySelector('option[value="event"]');
      if (eventOpt) eventOpt.hidden = !isScioly;
      scope.value = isScioly ? 'event' : 'all';
    }
    const len = document.querySelector('#quizLength');
    if (len) len.value = T.quizLength;
    const caseBtn = document.querySelector('#caseQuiz');
    if (caseBtn) caseBtn.textContent = tier === 'foundation' ? 'Challenge: clinical cases' : 'Clinical reasoning cases';
    const flashTopic = document.querySelector('#flashcardTopic');
    if (flashTopic) flashTopic.value = 'all';

    // field-notes label
    const progressLabel = document.querySelector('.progress-row > span');
    if (progressLabel) progressLabel.textContent = tier === 'foundation' ? 'The essentials' : isScioly ? 'Olympiad essentials' : 'Key points';

    // atlas starting system (once per page load, after the 3D module is ready)
    startSystem = primary.system;
    maybeSetStartSystem();
  }

  function levelLabel(level) {
    return ({ middle: 'middle school', high: 'high school', college: 'college or university', coach: 'teacher or coach', independent: 'learning on your own' })[level] || 'learner';
  }

  function tierControl(active) {
    return '<div class="tier-control" role="group" aria-label="Difficulty"><span>Difficulty</span>' +
      TIER_ORDER.map(t => '<button type="button" data-tier="' + t + '" aria-pressed="' + (t === active) + '">' + TIERS[t].name + '</button>').join('') + '</div>';
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.tier-control [data-tier]');
    if (!b) return;
    const p = loadProfile();
    if (b.dataset.tier === baseTier(p)) localStorage.removeItem(TIER_KEY);
    else localStorage.setItem(TIER_KEY, b.dataset.tier);
    render(p);
    const again = document.querySelector('.tier-control [data-tier="' + b.dataset.tier + '"]');
    if (again) again.focus();
    const t = document.querySelector('#toast');
    if (t) { t.textContent = 'Difficulty set to ' + TIERS[b.dataset.tier].name; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2000); }
  });

  /* Start the atlas on the goal's system once the 3D module has wired the pills. */
  let startSystem = null, startApplied = false;
  function maybeSetStartSystem() {
    if (startApplied || !startSystem || !window.bioOlympianModuleStarted) return;
    if (location.hash && location.hash !== '#explore' && location.hash !== '#top') return;
    const pill = document.querySelector('.pill[data-system="' + startSystem + '"]');
    if (pill && !pill.classList.contains('selected')) pill.click();
    startApplied = true;
  }
  window.addEventListener('load', () => setTimeout(maybeSetStartSystem, 50));

  /* ---------- question pool by tier (called from the quiz code) ---------- */
  function quizPool(pool, mode) {
    if (mode === 'missed' || mode === 'case') return pool;
    const tier = tierOf(loadProfile());
    if (tier === 'foundation') {
      const basic = pool.filter(q => q.level !== 'advanced');
      return basic.length >= 5 ? basic : pool;
    }
    if (tier === 'advanced') {
      const hard = pool.filter(q => q.level === 'advanced');
      return hard.length >= 10 ? hard : pool;
    }
    return pool;
  }

  /* ---------- organ deep dive depth ---------- */
  function adaptDeepDive() {
    const body = document.querySelector('#modalBody');
    if (!body) return;
    const grid = body.querySelector('.deep-grid');
    if (!grid || grid.dataset.tiered) return;
    grid.dataset.tiered = '1';
    const tier = tierOf(loadProfile());
    if (tier !== 'foundation') return;
    const keep = ['Mechanism & physiology', 'Process application', 'Cross-system integration'];
    grid.querySelectorAll('.deep-section').forEach(sec => {
      const h = sec.querySelector('h3');
      if (h && !keep.includes(h.textContent.trim())) sec.classList.add('tier-collapsed');
    });
    const parts = body.querySelector('.organ-parts');
    if (parts) parts.removeAttribute('open');
    const note = document.createElement('p');
    note.className = 'tier-note';
    note.textContent = TIERS.foundation.guideNote;
    grid.parentNode.insertBefore(note, grid);
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'road-act tier-more';
    more.textContent = 'Show the full notes';
    more.addEventListener('click', () => {
      grid.querySelectorAll('.tier-collapsed').forEach(s => s.classList.remove('tier-collapsed'));
      note.remove(); more.remove();
    });
    grid.parentNode.insertBefore(more, grid.nextSibling);
  }

  function init() {
    const body = document.querySelector('#modalBody');
    if (body) new MutationObserver(adaptDeepDive).observe(body, { childList: true });
    render(loadProfile());
  }
  document.addEventListener('bioolympian:profile', e => render(e.detail));

  window.bioPersonalize = { describe, quizPool, render: () => render(loadProfile()), tierOf: () => tierOf(loadProfile()), onModuleReady: maybeSetStartSystem };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
