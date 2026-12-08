import { createAsciify } from './asciify-core.js';

// A quiet layer behind the content; only actual background gestures produce waves.
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const live = new Map();
const intro = document.getElementById('intro');
const surfaces = [...document.querySelectorAll('[data-ascii-surface]')];
const controls = 'a,button,input,select,textarea,video,[role="button"],.work-details,.menu-panel';
const viewportControls = '.portfolio-navigation-header,.site-footer,.project-topbar,.app-header,.sidebar,.sidebar-backdrop';
const blockingLayers = '.visual-sync-screen,.route-loading,.lightbox,.modal.open,dialog[open]';
let downX = 0, downY = 0, gestureDragged = false, observer, loadingObserver;
let armed = false, stopped = false;

const introReady = () => !intro?.isConnected || intro.classList.contains('done');
const active = () => !motionPreference.matches && !document.hidden && introReady() &&
  !document.querySelector(blockingLayers);
function acceptPointer(event, section) {
  const target = event.target;
  if (!(target instanceof Element) || !section.contains(target) || target.closest(controls)) return false;
  if (section.dataset.asciiSurface === 'viewport' && target.closest(viewportControls)) return false;
  if (document.querySelector('.ribbon.dragging')) return false;
  if (event.type === 'pointermove') return finePointer.matches;
  return event.button === 0 && !gestureDragged;
}
function onDown(event) { downX = event.clientX; downY = event.clientY; gestureDragged = false; }
function onMove(event) {
  if (event.buttons || event.pointerType === 'touch') {
    if (Math.hypot(event.clientX - downX, event.clientY - downY) > 7) gestureDragged = true;
  }
}
window.addEventListener('pointerdown', onDown, { passive: true });
window.addEventListener('pointermove', onMove, { passive: true });

function mount(section) {
  if (stopped || live.has(section)) return;
  const canvas = section.querySelector('.ascii-field');
  if (!canvas) return;
  const archive = section.id === 'works';
  const viewport = section.dataset.asciiSurface === 'viewport';
  const palette = getComputedStyle(document.documentElement);
  const themeColor = (name, fallback) => palette.getPropertyValue(`--portfolio-${name}`).trim() || fallback;
  const effect = createAsciify({ output: canvas }, {
    source: 'gradient', background: viewport ? 'auto' : themeColor('white', '#fff'),
    colors: [
      themeColor('cobalt', '#012bc4'), themeColor('sky', '#afd4f9'),
      themeColor('ice', '#edf3ff'), themeColor('lime', '#b2e209'),
    ],
    characters: ' .-=+xX0#', fontFamily: 'ui-monospace, Consolas, monospace',
    radius: archive ? 94 : 114, cellSize: 13, trail: .8, flow: .24,
    density: archive ? .43 : .56, opacity: archive ? .25 : .42,
    depth: .12, flicker: .12, glow: .09, grain: 0, veil: 0, ambient: 0,
    click: 'wave', isActive: active,
    acceptPointer: event => acceptPointer(event, section),
  });
  if (!effect) { canvas.hidden = true; live.set(section, null); return; }
  live.set(section, effect);
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    effect.destroy();
    live.set(section, null);
    canvas.hidden = true;
  }, { once: true });
}
function arm() {
  if (armed || stopped || motionPreference.matches || !introReady() ||
      document.querySelector('.visual-sync-screen')) return;
  armed = true;
  const schedule = section => {
    const prepare = () => { if (section.isConnected) mount(section); };
    if ('requestIdleCallback' in window) requestIdleCallback(prepare, { timeout: 1200 });
    else setTimeout(prepare, 180);
  };
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) schedule(entry.target); });
    }, { rootMargin: '100px' });
    surfaces.forEach(section => observer.observe(section));
  } else surfaces.forEach(schedule);
}
if (!introReady()) {
  loadingObserver = new MutationObserver(() => {
    if (introReady()) { loadingObserver.disconnect(); arm(); }
  });
  loadingObserver.observe(intro, { attributes: true, attributeFilter: ['class'] });
}
window.addEventListener('portfolio:visual-ready', arm);
motionPreference.addEventListener('change', arm);
arm();
window.addEventListener('pagehide', event => {
  if (event.persisted) return;
  stopped = true;
  observer?.disconnect();
  loadingObserver?.disconnect();
  live.forEach(effect => effect?.destroy());
  live.clear();
  window.removeEventListener('pointerdown', onDown);
  window.removeEventListener('pointermove', onMove);
  window.removeEventListener('portfolio:visual-ready', arm);
  motionPreference.removeEventListener('change', arm);
});
