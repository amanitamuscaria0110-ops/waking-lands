import { EventType, Rive, type Event } from '@rive-app/webgl2';
import { hitButton } from './button-hit';
import {
  BUTTON_EVENTS,
  SCREEN,
  SCREEN_NAMES,
  VM,
  type ScreenId,
} from './vm-contract';

export type GameState = {
  screen: ScreenId;
  screenName: string;
  wheel: boolean;
  hasSave: boolean;
  health: number;
  mana: number;
  toast: string;
  skillTip: string;
  lastEvent: string;
};

export type GameControllerOptions = {
  onStateChange?: (state: GameState) => void;
  onLog?: (message: string) => void;
};

const ROOM_PAGES: ReadonlySet<number> = new Set([
  SCREEN.map,
  SCREEN.player,
  SCREEN.events,
  SCREEN.world,
  SCREEN.quests,
]);

const SKILL_TIPS: Record<string, string> = {
  [BUTTON_EVENTS.skillRoot]: 'Root',
  [BUTTON_EVENTS.skillSearch]: 'Search',
  [BUTTON_EVENTS.skillLevitate]: 'Levitate',
  [BUTTON_EVENTS.skillWard]: 'Ward',
  [BUTTON_EVENTS.skillStrike]: 'Strike',
  [BUTTON_EVENTS.skillStudy]: 'Study',
  [BUTTON_EVENTS.skillBrew]: 'Brew',
};

function asScreen(value: number): ScreenId {
  if (value in SCREEN_NAMES) return value as ScreenId;
  return SCREEN.menu;
}

function eventName(event: Event): string {
  const data = event.data;
  if (!data || typeof data !== 'object') return '';
  if ('name' in data && typeof data.name === 'string') return data.name;
  return '';
}

export class GameController {
  private readonly rive: Rive;
  private readonly onStateChange?: (state: GameState) => void;
  private readonly onLog?: (message: string) => void;
  private lastEvent = '';
  private lastEventAt = 0;
  private bound = false;
  private canvas: HTMLCanvasElement | null = null;

  constructor(rive: Rive, options: GameControllerOptions = {}) {
    this.rive = rive;
    this.onStateChange = options.onStateChange;
    this.onLog = options.onLog;
  }

  bind(canvas: HTMLCanvasElement): void {
    if (this.bound) return;
    this.bound = true;
    this.canvas = canvas;
    Rive.suppressDeprecationWarnings = ['rive-events'];
    this.rive.on(EventType.RiveEvent, this.handleRiveEvent);
    canvas.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('keydown', this.handleKeyDown);
    this.rive.viewModelInstance?.number(VM.screen)?.on(this.handleVmScreen);
    this.applyMenuDefaults();
    this.emit();
  }

  dispose(): void {
    if (!this.bound) return;
    this.bound = false;
    this.rive.off(EventType.RiveEvent, this.handleRiveEvent);
    this.canvas?.removeEventListener('pointerup', this.handlePointerUp);
    this.canvas = null;
    window.removeEventListener('keydown', this.handleKeyDown);
    this.rive.viewModelInstance?.number(VM.screen)?.off(this.handleVmScreen);
  }

  private handleVmScreen = (): void => {
    this.emit();
  };

  getState(): GameState {
    const vm = this.rive.viewModelInstance;
    const screen = asScreen(vm?.number(VM.screen)?.value ?? SCREEN.menu);
    return {
      screen,
      screenName: SCREEN_NAMES[screen],
      wheel: vm?.boolean(VM.wheel)?.value ?? false,
      hasSave: vm?.boolean(VM.hasSave)?.value ?? false,
      health: vm?.number(VM.health)?.value ?? 0,
      mana: vm?.number(VM.mana)?.value ?? 0,
      toast: vm?.string(VM.toast)?.value ?? '',
      skillTip: vm?.string(VM.skillTip)?.value ?? '',
      lastEvent: this.lastEvent,
    };
  }

  private handleRiveEvent = (event: Event): void => {
    const name = eventName(event);
    if (!name) return;
    this.lastEvent = name;
    this.lastEventAt = performance.now();
    this.onLog?.(`event | ${name}`);
    this.applyButton(name);
    this.emit();
  };

  private handlePointerUp = (event: PointerEvent): void => {
    const canvas = this.canvas;
    if (!canvas) return;
    const started = performance.now();
    const point = this.canvasToArtboard(canvas, event.clientX, event.clientY);
    window.setTimeout(() => {
      if (this.lastEventAt >= started) return;
      const state = this.getState();
      const eventKidsOpen = (this.rive.viewModelInstance?.number(VM.showEventKids)?.value ?? 0) >= 1;
      const name = hitButton(state.screen, state.wheel, point.x, point.y, eventKidsOpen);
      if (!name) return;
      this.lastEvent = name;
      this.onLog?.(`hit | ${name} @ ${Math.round(point.x)},${Math.round(point.y)}`);
      this.applyButton(name);
      this.emit();
    }, 40);
  };

  private canvasToArtboard(
    canvas: HTMLCanvasElement,
    clientX: number,
    clientY: number,
  ): { x: number; y: number } {
    const rect = canvas.getBoundingClientRect();
    const artboardW = this.rive.artboardWidth || 1920;
    const artboardH = this.rive.artboardHeight || 1080;
    return {
      x: ((clientX - rect.left) / Math.max(1, rect.width)) * artboardW,
      y: ((clientY - rect.top) / Math.max(1, rect.height)) * artboardH,
    };
  }

  private handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Tab') return;
    event.preventDefault();
    const state = this.getState();
    if (state.screen === SCREEN.room) {
      this.setWheel(!state.wheel);
      this.emit();
      return;
    }
    if (ROOM_PAGES.has(state.screen) || state.screen === SCREEN.skills) {
      this.goBack();
      this.emit();
    }
  };

  private applyButton(name: string): void {
    switch (name) {
      case BUTTON_EVENTS.continue:
        this.enterRoom(this.getState().hasSave ? 'Loaded' : 'Continue');
        return;
      case BUTTON_EVENTS.newGame:
        this.startGame();
        return;
      case BUTTON_EVENTS.loadGame:
        this.go(SCREEN.load);
        return;
      case BUTTON_EVENTS.settings:
        this.go(SCREEN.settings);
        return;
      case BUTTON_EVENTS.exit:
        this.setToast('Close this tab to quit');
        return;
      case BUTTON_EVENTS.back:
        this.goBack();
        return;
      case BUTTON_EVENTS.wheelMap:
        this.go(SCREEN.map);
        return;
      case BUTTON_EVENTS.wheelPlayer:
        this.go(SCREEN.player);
        return;
      case BUTTON_EVENTS.wheelEvents:
        this.go(SCREEN.events);
        return;
      case BUTTON_EVENTS.wheelWorld:
        this.go(SCREEN.world);
        return;
      case BUTTON_EVENTS.wheelQuests:
        this.go(SCREEN.quests);
        return;
      case BUTTON_EVENTS.wheelMenu:
        this.go(SCREEN.menu);
        return;
      case BUTTON_EVENTS.loadSave1:
      case BUTTON_EVENTS.loadSave2:
      case BUTTON_EVENTS.loadSave3:
        this.enterRoom(name.replace(' Click', ''));
        return;
      case BUTTON_EVENTS.eventsBranch:
        this.toggleShown(VM.showEventKids);
        return;
      case BUTTON_EVENTS.event1:
      case BUTTON_EVENTS.event2:
      case BUTTON_EVENTS.event3:
        this.setToast(name.replace(' Click', ''));
        return;
      default:
        if (name in SKILL_TIPS) {
          this.setString(VM.skillTip, SKILL_TIPS[name] ?? '');
        }
    }
  }

  private applyMenuDefaults(): void {
    this.setNumber(VM.screen, SCREEN.menu);
    this.setWheel(false);
    this.setBoolean(VM.hasSave, false);
    this.setNumber(VM.health, 100);
    this.setNumber(VM.mana, 80);
    this.setNumber(VM.defense, 40);
    this.setNumber(VM.level, 15);
    this.setBoolean(VM.music, true);
    this.setBoolean(VM.sound, true);
    this.setString(VM.healthText, 'Health 100');
    this.setString(VM.manaText, 'Mana 80');
    this.setString(VM.musicText, 'Music: on');
    this.setString(VM.soundText, 'Sound: on');
    this.setString(VM.roomText, 'Room 1');
    this.setString(VM.saveText, 'Save 1: empty');
    this.setString(VM.skillTip, '');
    this.setString(VM.toast, '');
    this.setNumber(VM.showPrev, 0);
    this.setNumber(VM.showNext, 1);
    this.setNumber(VM.showSearch, 0);
    this.setNumber(VM.showEventKids, 0);
    this.setNumber(VM.showWorldKids, 0);
    this.setNumber(VM.showQuestKids, 0);
  }

  private startGame(): void {
    this.setBoolean(VM.hasSave, true);
    this.setNumber(VM.health, 100);
    this.setNumber(VM.mana, 80);
    this.setString(VM.healthText, 'Health 100');
    this.setString(VM.manaText, 'Mana 80');
    this.setString(VM.roomText, 'Room 1');
    this.setString(VM.saveText, 'Save 1: Room 1');
    this.enterRoom('New game');
  }

  private enterRoom(toast: string): void {
    this.setBoolean(VM.hasSave, true);
    this.setString(VM.saveText, 'Save 1: Room 1');
    this.go(SCREEN.room);
    this.setToast(toast);
  }

  private goBack(): void {
    const screen = this.getState().screen;
    if (screen === SCREEN.skills) {
      this.go(SCREEN.player);
      return;
    }
    if (ROOM_PAGES.has(screen)) {
      this.go(SCREEN.room);
      return;
    }
    this.go(SCREEN.menu);
  }

  private go(screen: ScreenId): void {
    this.setNumber(VM.screen, screen);
    this.setWheel(false);
    this.setString(VM.skillTip, '');
    this.setToast('');
  }

  private setWheel(open: boolean): void {
    this.setBoolean(VM.wheel, open);
    this.setNumber(VM.showWheel, open ? 1 : 0);
  }

  private toggleShown(path: string): void {
    const current = this.rive.viewModelInstance?.number(path)?.value ?? 0;
    this.setNumber(path, current >= 1 ? 0 : 1);
  }

  private setToast(text: string): void {
    this.setString(VM.toast, text);
  }

  private setNumber(path: string, value: number): void {
    const prop = this.rive.viewModelInstance?.number(path);
    if (prop) prop.value = value;
  }

  private setBoolean(path: string, value: boolean): void {
    const prop = this.rive.viewModelInstance?.boolean(path);
    if (prop) prop.value = value;
  }

  private setString(path: string, value: string): void {
    const prop = this.rive.viewModelInstance?.string(path);
    if (prop) prop.value = value;
  }

  private emit(): void {
    this.onStateChange?.(this.getState());
  }
}
