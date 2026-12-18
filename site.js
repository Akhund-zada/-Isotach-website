'use strict';

const compact = matchMedia('(max-width: 800px)');
const menu = document.querySelector('.menu');
const navigation = document.querySelector('#navigation');

function setMenu(open) {
  menu.hidden = !compact.matches;
  menu.setAttribute('aria-expanded', String(open));
  navigation.hidden = compact.matches && !open;
}
setMenu(false);
compact.addEventListener('change', () => setMenu(false));
menu.addEventListener('click', () => setMenu(navigation.hidden));
document.querySelector('.header').addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && compact.matches && !navigation.hidden) {
    menu.focus();
    setMenu(false);
  }
});
navigation.addEventListener('click', (event) => {
  if (compact.matches && event.target.closest('a')) {
    menu.focus({ preventScroll: true });
    setMenu(false);
  }
});

const language = document.querySelector('[data-language]');
const languageKey = 'isotach-language';
try {
  const preferredLanguage = localStorage.getItem(languageKey);
  if (document.documentElement.lang === 'en' && document.body.dataset.page === 'index'
      && !location.hash && preferredLanguage === 'ru') {
    location.replace(language.href);
  }
} catch {
  // The language link still works when storage is disabled.
}
language.addEventListener('click', () => {
  try { localStorage.setItem(languageKey, language.dataset.language); } catch {}
  if (location.hash) language.hash = location.hash;
});

const architecture = document.querySelector('.architecture');
if (architecture) {
  architecture.addEventListener('click', (event) => {
    const node = event.target.closest('[data-node]');
    if (!node) return;
    for (const item of architecture.querySelectorAll('[data-node]')) {
      item.setAttribute('aria-pressed', String(item === node));
    }
    architecture.querySelector('.map-detail strong').textContent = node.dataset.title;
    architecture.querySelector('.map-detail p').textContent = node.dataset.detail;
  });
}

const demo = document.querySelector('.demo');
if (demo) {
  const records = JSON.parse(demo.dataset.records);
  const scenario = demo.querySelector('#scenario');
  const recipient = demo.querySelector('#recipient');
  const consent = demo.querySelector('#demo-consent');
  const consentRow = demo.querySelector('#consent-row');
  const output = demo.querySelector('#recipient-view');
  const packageView = demo.querySelector('#package-view');
  const panel = demo.querySelector('.recipient-panel');

  function updatePreview(animate = false) {
    const selected = [...demo.querySelectorAll('input[name="record"]:checked')].map((input) => input.value);
    const context = records.filter(([project, kind]) => project === scenario.value && selected.includes(kind));
    const external = recipient.value === 'external';
    const permitted = !external || consent.checked;
    consentRow.hidden = !external;
    const payload = { illustrative: true, project: scenario.selectedOptions[0].text, records: context.map(([, type,, value]) => ({ type, value })) };
    packageView.textContent = JSON.stringify(payload, null, 2);
    const activeModel = document.createElement('strong');
    activeModel.textContent = recipient.selectedOptions[0].text;
    output.replaceChildren(activeModel);
    if (!permitted || !context.length) {
      const note = document.createElement('p');
      note.textContent = permitted ? demo.dataset.empty : demo.dataset.locked;
      output.append(note);
    } else {
      const list = document.createElement('ul');
      for (const [,, label, value] of context) {
        const entry = document.createElement('li');
        entry.textContent = label + ' — ' + value;
        list.append(entry);
      }
      output.append(list);
    }
    if (animate) {
      panel.classList.remove('arrived');
      requestAnimationFrame(() => requestAnimationFrame(() => panel.classList.add('arrived')));
    }
  }
  demo.addEventListener('change', (event) => {
    if (event.target !== consent) consent.checked = false;
    updatePreview(true);
  });
  updatePreview();
}

const stage = document.querySelector('.product-frame');
if (stage) {
  const modes = [...stage.querySelectorAll('[data-mode]')];
  const snapshots = [...stage.querySelectorAll('[data-mode-image]')];
  const caption = stage.querySelector('[data-mode-caption]');
  const enlarge = stage.querySelector('[data-enlarge]');
  for (const mode of modes) {
    mode.hidden = false;
    mode.addEventListener('click', () => {
      const name = mode.dataset.mode;
      const snapshot = snapshots.find((image) => image.dataset.modeImage === name);
      for (const image of snapshots) image.hidden = image !== snapshot;
      for (const button of modes) button.setAttribute('aria-pressed', String(button === mode));
      caption.textContent = snapshot.dataset.description;
      enlarge.href = snapshot.src;
      enlarge.dataset.caption = mode.textContent;
    });
  }
  enlarge.dataset.caption = modes[0].textContent;
}

const dialog = document.querySelector('#lightbox');
if (dialog && typeof dialog.showModal === 'function') {
  let opener;
  for (const link of document.querySelectorAll('[data-enlarge]')) {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      const title = link.dataset.caption || link.getAttribute('aria-label');
      dialog.querySelector('strong').textContent = title;
      const image = dialog.querySelector('img');
      image.src = link.href;
      image.alt = link.querySelector('img')?.alt || title;
      dialog.showModal();
    });
  }
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => opener?.focus());
}

const journal = document.querySelector('#journal');
if (journal && typeof developmentJournal !== 'undefined') {
  const russian = document.documentElement.lang === 'ru';
  const labels = { 'Experiment 002': 'Эксперимент 002', 'Owner-supplied': 'По сообщению владельца' };
  const format = new Intl.DateTimeFormat(russian ? 'ru-RU' : 'en-GB', { dateStyle: 'medium', timeZone: 'UTC' });
  for (const [date, title, titleRu, description, descriptionRu, source] of [...developmentJournal].reverse()) {
    const entry = document.createElement('li');
    const stamp = document.createElement(date ? 'time' : 'span');
    if (date) {
      stamp.dateTime = date;
      stamp.textContent = format.format(new Date(date));
    } else {
      stamp.textContent = source;
    }
    const body = document.createElement('div');
    const heading = document.createElement('strong');
    const note = document.createElement('p');
    heading.textContent = russian ? titleRu : title;
    note.textContent = russian ? descriptionRu : description;
    const evidence = russian ? labels[source] || source : source;
    if (date) {
      const ref = document.createElement('small');
      ref.textContent = evidence;
      body.append(heading, note, ref);
    } else {
      body.append(heading, note);
    }
    entry.append(stamp, body);
    journal.append(entry);
  }
}

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-enter');
        reveal.unobserve(entry.target);
      }
    }
  }, { threshold: .15 });
  for (const section of document.querySelectorAll('[data-reveal]')) {
    reveal.observe(section);
  }
}

