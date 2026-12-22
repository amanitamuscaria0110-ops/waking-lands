# AGENTS — Waking Lands web host

Work in `projects/waking-lands-game/`. The open Rive file is `prototype`.

## Split

- Rive draws screens, hover/click, and fires events named `"<button> Click"`.
- The TypeScript host owns screen changes. It listens to those events and writes `Shell.screen`.
- The shell layout script still owns Tab, the room HUD, Dead, Settings music/sound, the Player Skills hotspot, and World/Quests branch toggles. Those screens do not have button artboards yet.
- Do not put menu, wheel, load, events, skills, or Back clicks back onto shell coordinates.
- Do not call `event:hit()` on menu or wheel screens. Nested button listeners need the pointer.
- Each nested button must play that button artboard's `State Machine 1`. If the nested instance still points at the parent screen `stateMachine`, hover and Click events never run.
- Nested screen artboards on `shell` currently have no nested state machine of their own. If the web runtime does not deliver the button Click event, the host falls back to the nested button rectangles in `src/game/button-hit.ts`.

## Runtime

- File: `public/prototype.riv`
- Artboard: `shell`
- View model: `Shell`
- Start: `screen = 0` (MainMenu)

## Button events

| Event | Host action |
|---|---|
| `Continue Click` | Room |
| `New Game Click` | Room, mark save |
| `Load Game Click` | Load |
| `Settings Click` | Settings |
| `Exit Click` | Toast |
| `Back Button  Click` | Skills → Player; Map/Player/Events/World/Quests → Room; otherwise Menu |
| `Wheel Map Click` | Map |
| `Wheel Player Click` | Player |
| `Wheel Events Click` | Events |
| `Wheel World Click` | World |
| `Wheel Quests Click` | Quests |
| `Wheel Menu Click` | Menu |
| `Load Save 1/2/3 Click` | Room |
| `Events Branch Click` | Toggle `showEventKids` |
| `Event 1/2/3 Click` | Toast, stay on Events |
| `Skill * Click` | Stay on Skills, write `skillTip` |

Tab in Room toggles the wheel. Tab on a room page closes it.

## After Rive edits

Export For runtime into `public/prototype.riv`, then reload the page.
