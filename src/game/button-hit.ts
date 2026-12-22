import { BUTTON_EVENTS, SCREEN, type ScreenId } from './vm-contract';

export type ButtonHit = {
  event: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

const MENU_BUTTONS: ButtonHit[] = [
  { event: BUTTON_EVENTS.continue, x: 717, y: 289.5, w: 486, h: 129 },
  { event: BUTTON_EVENTS.newGame, x: 717, y: 377.5, w: 486, h: 129 },
  { event: BUTTON_EVENTS.loadGame, x: 717, y: 465.5, w: 486, h: 129 },
  { event: BUTTON_EVENTS.settings, x: 717, y: 553.5, w: 486, h: 129 },
  { event: BUTTON_EVENTS.exit, x: 717, y: 641.5, w: 486, h: 129 },
];

const WHEEL_BUTTONS: ButtonHit[] = [
  { event: BUTTON_EVENTS.wheelMap, x: 807, y: 225.5, w: 306, h: 149 },
  { event: BUTTON_EVENTS.wheelPlayer, x: 1067, y: 345.5, w: 306, h: 149 },
  { event: BUTTON_EVENTS.wheelEvents, x: 1067, y: 585.5, w: 306, h: 149 },
  { event: BUTTON_EVENTS.wheelWorld, x: 807, y: 705.5, w: 306, h: 149 },
  { event: BUTTON_EVENTS.wheelQuests, x: 547, y: 585.5, w: 306, h: 149 },
  { event: BUTTON_EVENTS.wheelMenu, x: 547, y: 345.5, w: 306, h: 149 },
];

const LOAD_BUTTONS: ButtonHit[] = [
  { event: BUTTON_EVENTS.loadSave1, x: 617, y: 309.5, w: 686, h: 133 },
  { event: BUTTON_EVENTS.loadSave2, x: 617, y: 397.5, w: 686, h: 133 },
  { event: BUTTON_EVENTS.loadSave3, x: 617, y: 485.5, w: 686, h: 133 },
  { event: BUTTON_EVENTS.back, x: 837, y: 629.5, w: 246, h: 113 },
];

const SKILL_BUTTONS: ButtonHit[] = [
  { event: BUTTON_EVENTS.skillRoot, x: 847, y: 453.5, w: 226, h: 133 },
  { event: BUTTON_EVENTS.skillSearch, x: 607, y: 293.5, w: 226, h: 133 },
  { event: BUTTON_EVENTS.skillLevitate, x: 1087, y: 293.5, w: 226, h: 133 },
  { event: BUTTON_EVENTS.skillWard, x: 547, y: 573.5, w: 226, h: 133 },
  { event: BUTTON_EVENTS.skillStrike, x: 1147, y: 573.5, w: 226, h: 133 },
  { event: BUTTON_EVENTS.skillStudy, x: 727, y: 753.5, w: 226, h: 133 },
  { event: BUTTON_EVENTS.skillBrew, x: 967, y: 753.5, w: 226, h: 133 },
  { event: BUTTON_EVENTS.back, x: -3, y: 9.5, w: 246, h: 113 },
];

const EVENT_BUTTONS: ButtonHit[] = [
  { event: BUTTON_EVENTS.eventsBranch, x: 477, y: 209.5, w: 966, h: 129 },
  { event: BUTTON_EVENTS.event1, x: 537, y: 293.5, w: 906, h: 121 },
  { event: BUTTON_EVENTS.event2, x: 537, y: 369.5, w: 906, h: 121 },
  { event: BUTTON_EVENTS.event3, x: 537, y: 445.5, w: 906, h: 121 },
  { event: BUTTON_EVENTS.back, x: -3, y: 9.5, w: 246, h: 113 },
];

const BACK_BOTTOM: ButtonHit[] = [
  { event: BUTTON_EVENTS.back, x: 837, y: 629.5, w: 246, h: 113 },
];

const BACK_TOP: ButtonHit[] = [
  { event: BUTTON_EVENTS.back, x: -3, y: 9.5, w: 246, h: 113 },
];

function hits(button: ButtonHit, x: number, y: number): boolean {
  return x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h;
}

function firstHit(buttons: ButtonHit[], x: number, y: number): string | null {
  for (const button of buttons) {
    if (hits(button, x, y)) return button.event;
  }
  return null;
}

export function hitButton(
  screen: ScreenId,
  wheel: boolean,
  x: number,
  y: number,
  eventKidsOpen: boolean,
): string | null {
  if (wheel) return firstHit(WHEEL_BUTTONS, x, y);
  if (screen === SCREEN.menu) return firstHit(MENU_BUTTONS, x, y);
  if (screen === SCREEN.load) return firstHit(LOAD_BUTTONS, x, y);
  if (screen === SCREEN.settings) return firstHit(BACK_BOTTOM, x, y);
  if (screen === SCREEN.skills) return firstHit(SKILL_BUTTONS, x, y);
  if (screen === SCREEN.events) {
    const buttons = eventKidsOpen
      ? EVENT_BUTTONS
      : EVENT_BUTTONS.filter((button) => button.event === BUTTON_EVENTS.eventsBranch || button.event === BUTTON_EVENTS.back);
    return firstHit(buttons, x, y);
  }
  if (
    screen === SCREEN.map ||
    screen === SCREEN.player ||
    screen === SCREEN.world ||
    screen === SCREEN.quests
  ) {
    return firstHit(BACK_TOP, x, y);
  }
  return null;
}
