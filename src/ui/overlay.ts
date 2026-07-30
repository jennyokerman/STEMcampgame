type OverlayId = 'menu' | 'hud' | 'pause' | 'gameover';

const overlays = new Map<OverlayId, HTMLElement>();

export function getOverlayContainer(): HTMLElement {
  const container = document.getElementById('game-container');
  if (!container) throw new Error('Missing #game-container element');
  return container;
}

export function showOverlay(id: OverlayId, html: string): HTMLElement {
  hideOverlay(id);

  const el = document.createElement('div');
  el.id = `overlay-${id}`;
  el.className =
    'absolute inset-0 z-10 flex items-center justify-center pointer-events-auto font-game';
  el.innerHTML = html;

  getOverlayContainer().appendChild(el);
  overlays.set(id, el);
  return el;
}

export function hideOverlay(id: OverlayId): void {
  const existing = overlays.get(id) ?? document.getElementById(`overlay-${id}`);
  existing?.remove();
  overlays.set(id, undefined as unknown as HTMLElement);
  overlays.delete(id);
}

export function hideAllOverlays(): void {
  (['menu', 'hud', 'pause', 'gameover'] as OverlayId[]).forEach(hideOverlay);
}

export function updateHud(values: {
  lives: number;
  score: number;
  timer: string;
  collectibles: string;
}): void {
  const livesEl = document.getElementById('hud-lives');
  const scoreEl = document.getElementById('hud-score');
  const timerEl = document.getElementById('hud-timer');
  const collectEl = document.getElementById('hud-collectibles');

  if (livesEl) livesEl.textContent = String(values.lives);
  if (scoreEl) scoreEl.textContent = String(values.score);
  if (timerEl) timerEl.textContent = values.timer;
  if (collectEl) collectEl.textContent = values.collectibles;
}
