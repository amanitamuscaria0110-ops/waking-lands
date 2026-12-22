/**
 * prototype.riv contract.
 *
 * Runtime artboard: shell
 * View model: Shell
 * Buttons fire events named "<button> Click".
 * The page owns screen changes and writes Shell.screen.
 */

export const RIVE_FILE = '/prototype.riv';
export const ARTBOARD = 'shell';
export const VIEW_MODEL = 'Shell';
export const STATE_MACHINES = ['stateMachine', 'State Machine 1'] as const;

export const SCREEN = {
  menu: 0,
  settings: 1,
  load: 2,
  room: 3,
  map: 4,
  player: 5,
  skills: 6,
  events: 7,
  world: 8,
  quests: 9,
  dead: 10,
} as const;

export type ScreenId = (typeof SCREEN)[keyof typeof SCREEN];

export const SCREEN_NAMES: Record<ScreenId, string> = {
  [SCREEN.menu]: 'MainMenu',
  [SCREEN.settings]: 'Settings',
  [SCREEN.load]: 'Load',
  [SCREEN.room]: 'Room',
  [SCREEN.map]: 'Map',
  [SCREEN.player]: 'Player',
  [SCREEN.skills]: 'Skills',
  [SCREEN.events]: 'Events',
  [SCREEN.world]: 'World',
  [SCREEN.quests]: 'Quests',
  [SCREEN.dead]: 'Dead',
};

export const VM = {
  screen: 'screen',
  wheel: 'wheel',
  hasSave: 'hasSave',
  health: 'health',
  mana: 'mana',
  defense: 'defense',
  level: 'level',
  music: 'music',
  sound: 'sound',
  skillTip: 'skillTip',
  toast: 'toast',
  healthText: 'healthText',
  manaText: 'manaText',
  musicText: 'musicText',
  soundText: 'soundText',
  roomText: 'roomText',
  saveText: 'saveText',
  showPrev: 'showPrev',
  showNext: 'showNext',
  showWheel: 'showWheel',
  showSearch: 'showSearch',
  showEventKids: 'showEventKids',
  showWorldKids: 'showWorldKids',
  showQuestKids: 'showQuestKids',
} as const;

export const BUTTON_EVENTS = {
  continue: 'Continue Click',
  newGame: 'New Game Click',
  loadGame: 'Load Game Click',
  settings: 'Settings Click',
  exit: 'Exit Click',
  back: 'Back Button  Click',
  wheelMap: 'Wheel Map Click',
  wheelPlayer: 'Wheel Player Click',
  wheelEvents: 'Wheel Events Click',
  wheelWorld: 'Wheel World Click',
  wheelQuests: 'Wheel Quests Click',
  wheelMenu: 'Wheel Menu Click',
  loadSave1: 'Load Save 1 Click',
  loadSave2: 'Load Save 2 Click',
  loadSave3: 'Load Save 3 Click',
  eventsBranch: 'Events Branch Click',
  event1: 'Event 1 Click',
  event2: 'Event 2 Click',
  event3: 'Event 3 Click',
  skillRoot: 'Skill Root Click',
  skillSearch: 'Skill Search Click',
  skillLevitate: 'Skill Levitate Click',
  skillWard: 'Skill Ward Click',
  skillStrike: 'Skill Strike Click',
  skillStudy: 'Skill Study Click',
  skillBrew: 'Skill Brew Click',
} as const;
