# Waking Lands — web prototype

Live: https://waking-lands-game.vercel.app/  
GitHub: https://github.com/amanitamuscaria0110-ops/waking-lands

Vite host + `public/prototype.riv`.

Runtime artboard: `shell`  
View model: `Shell`  
Start screen: MainMenu (`Shell.screen = 0`)

Buttons fire named Click events. The page writes `Shell.screen` and the other view-model values.

## Local run

```powershell
cd C:\Users\admin\Desktop\RIVE\projects\waking-lands-game
npm install
npm run dev
```

Open `http://127.0.0.1:5174/`. Production hides the sidebar unless `?debug=1`.

## Export

Rive Editor → Export → For runtime → `public/prototype.riv`.

## Screen numbers

| `Shell.screen` | Artboard |
|---|---|
| 0 | MainMenu |
| 1 | Settings |
| 2 | Load |
| 3 | Room |
| 4 | Map |
| 5 | Player |
| 6 | Skills |
| 7 | Events |
| 8 | World |
| 9 | Quests |
| 10 | Dead |

See `AGENTS.md` for the button contract.
