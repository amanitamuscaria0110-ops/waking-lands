import {
  Alignment,
  Fit,
  Layout,
  Rive,
  RiveFile,
  RuntimeLoader,
  type ViewModel,
} from '@rive-app/webgl2';
import riveWasmUrl from '@rive-app/webgl2/rive.wasm?url';
import riveFallbackWasmUrl from '@rive-app/webgl2/rive_fallback.wasm?url';
import {
  formatScaleHint,
  parseDisplayScale,
  resolveDisplayScale,
  type DisplayScale,
} from './display-scale';
import {
  formatArtboardResolveHint,
  resolveRuntimeArtboard,
} from './resolve-artboard';
import { ARTBOARD, RIVE_FILE, STATE_MACHINES, VIEW_MODEL } from './vm-contract';

export type { DisplayScale };

export type RiveMount = {
  rive: Rive;
  artboard: string;
  stateMachine: string;
  viewModel: string | null;
  resolveHint: string | null;
  setDisplayScale(scale: DisplayScale): string;
  dispose(): void;
};

export type RiveMountTargets = {
  canvas: HTMLCanvasElement;
  stage: HTMLElement;
  viewport: HTMLElement;
  scaleHint?: HTMLElement;
};

function resolveViewModel(rive: Rive): ViewModel | null {
  return rive.viewModelByName(VIEW_MODEL) ?? rive.defaultViewModel();
}

export function ensureViewModelBound(rive: Rive): string | null {
  if (rive.viewModelInstance) return VIEW_MODEL;
  const vm = resolveViewModel(rive);
  if (!vm) return null;
  const instance = vm.defaultInstance() ?? vm.instance();
  rive.bindViewModelInstance(instance);
  return VIEW_MODEL;
}

RuntimeLoader.setWasmUrl(riveWasmUrl);
RuntimeLoader.setWasmFallbackUrl(riveFallbackWasmUrl);
void RuntimeLoader.awaitInstance();

const MAX_DPR = 1.5;

function fetchRiveBuffer(): Promise<ArrayBuffer> {
  return fetch(RIVE_FILE, { cache: 'no-cache' }).then(async (response) => {
    if (!response.ok) {
      throw new Error(
        `${RIVE_FILE} not found (${response.status}). Export For runtime into public/prototype.riv.`,
      );
    }
    return response.arrayBuffer();
  });
}

function pickStateMachine(rive: Rive, artboardName: string): string {
  const names = rive.stateMachineNames;
  for (const candidate of STATE_MACHINES) {
    if (names.includes(candidate)) return candidate;
  }
  const first = names[0];
  if (!first) {
    throw new Error(`Artboard "${artboardName}" has no state machine.`);
  }
  return first;
}

function readArtboardSize(rive: Rive): { w: number; h: number } {
  return {
    w: rive.artboardWidth || 1920,
    h: rive.artboardHeight || 1080,
  };
}

function applyStageSize(
  rive: Rive,
  targets: RiveMountTargets,
  scale: DisplayScale,
): string {
  const { canvas, stage, viewport, scaleHint } = targets;
  const { w, h } = readArtboardSize(rive);
  const effective = resolveDisplayScale(
    scale,
    viewport.clientWidth,
    viewport.clientHeight,
    w,
    h,
  );
  const cssW = Math.max(1, Math.round(w * effective));
  const cssH = Math.max(1, Math.round(h * effective));
  const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

  stage.style.width = `${cssW}px`;
  stage.style.height = `${cssH}px`;
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  canvas.width = Math.max(1, Math.round(cssW * dpr));
  canvas.height = Math.max(1, Math.round(cssH * dpr));
  rive.resizeDrawingSurfaceToCanvas(dpr);

  const hint = formatScaleHint(scale, effective);
  if (scaleHint) scaleHint.textContent = hint;
  return hint;
}

export async function mountRive(
  targets: RiveMountTargets,
  initialScale: DisplayScale = 'fit',
): Promise<RiveMount> {
  const buffer = await fetchRiveBuffer();
  const riveFile = new RiveFile({ buffer, enableGPUCanvas: true });
  await riveFile.init();

  const resolved = resolveRuntimeArtboard(riveFile, ARTBOARD);
  const resolveHint = formatArtboardResolveHint(resolved, ARTBOARD);
  const runtimeArtboard = resolved.name;

  return new Promise((resolve, reject) => {
    let settled = false;
    let displayScale: DisplayScale = initialScale;
    let resizeObserver: ResizeObserver | null = null;

    const rive = new Rive({
      riveFile,
      canvas: targets.canvas,
      artboard: runtimeArtboard,
      stateMachine: STATE_MACHINES[0],
      autoplay: true,
      autoBind: true,
      enableGPUCanvas: true,
      layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
      onLoad: () => {
        if (settled) return;
        settled = true;
        applyStageSize(rive, targets, displayScale);
        resizeObserver = new ResizeObserver(() => {
          if (displayScale === 'fit') applyStageSize(rive, targets, displayScale);
        });
        resizeObserver.observe(targets.viewport);
        const stateMachine = pickStateMachine(rive, runtimeArtboard);
        const viewModel = ensureViewModelBound(rive);
        resolve({
          rive,
          artboard: runtimeArtboard,
          stateMachine,
          viewModel,
          resolveHint,
          setDisplayScale(scale: DisplayScale) {
            displayScale = scale;
            return applyStageSize(rive, targets, displayScale);
          },
          dispose() {
            resizeObserver?.disconnect();
            rive.cleanup();
          },
        });
      },
      onLoadError: (err) => {
        if (settled) return;
        settled = true;
        const base = err instanceof Error ? err.message : String(err);
        reject(new Error(`${base} · artboard "${runtimeArtboard}"`));
      },
    });
  });
}

export function readDisplayScaleFromSelect(select: HTMLSelectElement): DisplayScale {
  return parseDisplayScale(select.value);
}
