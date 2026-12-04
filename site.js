const menu = document.querySelector('.menu');
const nav = document.querySelector('#navigation');
const compact = window.matchMedia('(max-width: 760px)');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.hidden = compact.matches && !open;
}

function syncMenu() {
  menu.hidden = !compact.matches;
  setMenu(false);
}
syncMenu();
compact.addEventListener('change', syncMenu);
menu.addEventListener('click', () => setMenu(nav.hidden));
nav.addEventListener('click', (event) => {
  if (compact.matches && event.target.closest('a')) {
    menu.focus({ preventScroll: true });
    setMenu(false);
  }
});
document.querySelector('.header').addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && compact.matches && !nav.hidden) {
    menu.focus();
    setMenu(false);
  }
});

const gallery = document.querySelector('.view-switch');
const appImage = document.querySelector('#app-image');
const fullImage = document.querySelector('#full-image');
const viewLabel = document.querySelector('#view-label');
const galleryViews = {
  workspace: {
    title: 'Desktop workspace',
    source: './assets/app-workspace.png',
    description: 'The Isotach desktop app showing a sample conversation for the fictional Atlas field guide.',
  },
  memory: {
    title: 'Project memory',
    source: './assets/app-memory.png',
    description: 'The Isotach project memory screen showing a fictional project goal, requirement, and decision.',
  },
};
gallery.hidden = false;
gallery.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-view]');
  if (!button) return;
  const view = galleryViews[button.dataset.view];
  appImage.src = view.source;
  appImage.alt = view.description;
  fullImage.href = view.source;
  viewLabel.textContent = view.title;
  for (const option of gallery.querySelectorAll('button')) {
    option.setAttribute('aria-pressed', String(option === button));
  }
});