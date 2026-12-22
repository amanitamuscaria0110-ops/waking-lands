import './style.css';
import { showDevUi } from './app-mode';
import { GameController, type GameState } from './game/GameController';
import { mountRive, readDisplayScaleFromSelect, type RiveMount } from './game/RiveHost';

const DEV_UI = showDevUi();

type Ui = {
  canvas: HTMLCanvasElement;
  stage: HTMLElement;
  viewport: HTMLElement;
  scaleHint: HTMLElement | null;
  status: HTMLElement | null;
  log: HTMLElement | null;
  btnRestart: HTMLButtonElement | null;
  btnCopyLog: HTMLButtonElement | null;
  btnClearLog: HTMLButtonElement | null;
  scaleSelect: HTMLSelectElement | null;
};

let mount: RiveMount | null = null;
let controller: GameController | null = null;
const logLines: string[] = [];
const MAX_LOG_LINES = 500;

function queryRequired<T extends HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`Missing element: ${selector}`);
  return el;
}

function queryOptional<T extends HTMLElement>(selector: string): T | null {
  return document.querySelector<T>(selector);
}

function applyPlayerLayout(): void {
  document.getElementById('app')?.classList.add('app--player');
  document.getElementById('dev-toolbar')?.remove();
  document.getElementById('dev-sidebar')?.remove();
}

if (!DEV_UI) applyPlayerLayout();

const ui: Ui = {
  canvas: queryRequired('#rive-canvas'),
  stage: queryRequired('#rive-stage'),
  viewport: queryRequired('#stage-viewport'),
  scaleHint: DEV_UI ? queryOptional('#scale-hint') : null,
  status: DEV_UI ? queryOptional('#status') : null,
  log: DEV_UI ? queryOptional('#log') : null,
  btnRestart: DEV_UI ? queryOptional('#btn-restart') : null,
  btnCopyLog: DEV_UI ? queryOptional('#btn-copy-log') : null,
  btnClearLog: DEV_UI ? queryOptional('#btn-clear-log') : null,
  scaleSelect: DEV_UI ? queryOptional('#display-scale') : null,
};

function flushLogView(): void {
  if (!ui.log) return;
  ui.log.textContent = logLines.join('\n');
  ui.log.scrollTop = ui.log.scrollHeight;
}

function logLine(message: string): void {
  if (!DEV_UI) return;
  logLines.push(message);
  if (logLines.length > MAX_LOG_LINES) {
    logLines.splice(0, logLines.length - MAX_LOG_LINES);
  }
  flushLogView();
}

function clearLogView(): void {
  logLines.length = 0;
  flushLogView();
}

function renderStatus(state: GameState): void {
  if (!ui.status) return;
  ui.status.innerHTML = `
    <dl>
      <dt>Screen</dt><dd>${state.screen} · ${state.screenName}</dd>
      <dt>Wheel</dt><dd>${state.wheel ? 'open' : 'closed'}</dd>
      <dt>Save</dt><dd>${state.hasSave ? 'yes' : 'no'}</dd>
      <dt>Health / mana</dt><dd>${state.health} / ${state.mana}</dd>
      <dt>Toast</dt><dd>${state.toast || '—'}</dd>
      <dt>Skill tip</dt><dd>${state.skillTip || '—'}</dd>
      <dt>Last event</dt><dd>${state.lastEvent || '—'}</dd>
    </dl>
  `;
}

function readScale() {
  if (ui.scaleSelect) return readDisplayScaleFromSelect(ui.scaleSelect);
  return 'fit' as const;
}

async function remount(): Promise<void> {
  controller?.dispose();
  mount?.dispose();
  mount = null;
  controller = null;
  clearLogView();

  try {
    mount = await mountRive(
      {
        canvas: ui.canvas,
        stage: ui.stage,
        viewport: ui.viewport,
        scaleHint: ui.scaleHint ?? undefined,
      },
      readScale(),
    );
    controller = new GameController(mount.rive, {
      onStateChange: renderStatus,
      onLog: logLine,
    });
    controller.bind(ui.canvas);
    renderStatus(controller.getState());
    const vmNote = mount.viewModel ? ` · VM: ${mount.viewModel}` : ' · VM: unbound';
    const abNote = mount.resolveHint ? ` · ${mount.resolveHint}` : '';
    logLine(`mount | artboard=${mount.artboard} · SM=${mount.stateMachine}${vmNote}${abNote}`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    logLine(`mount failed | ${msg}`);
    if (ui.status) {
      ui.status.innerHTML = `<p class="err">${msg}</p>`;
    } else {
      ui.viewport.innerHTML = `<p class="player-error">${msg}</p>`;
    }
  }
}

ui.btnRestart?.addEventListener('click', () => {
  void remount();
});

ui.btnCopyLog?.addEventListener('click', async () => {
  const text = logLines.join('\n');
  try {
    await navigator.clipboard.writeText(text);
    logLine('copy | log copied');
  } catch {
    logLine('copy failed | clipboard unavailable');
  }
});

ui.btnClearLog?.addEventListener('click', () => {
  clearLogView();
});

ui.scaleSelect?.addEventListener('change', () => {
  if (mount) {
    mount.setDisplayScale(readScale());
    return;
  }
  void remount();
});

void remount();
