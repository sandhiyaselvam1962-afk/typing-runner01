# TYPING RUNNER

A complete, polished, fully playable 2D typing-based runner game featuring **6 unique levels**, real-time character validation, progressive difficulty, Web Audio API sound effects & music, persistent LocalStorage progression, and responsive desktop/mobile support.

## Features

- **6 Playable Levels** with distinct environments, obstacle types, word banks, and speeds.
- **Real-Time Typing Engine** with live character highlighting, error flash feedback, and case-insensitive input.
- **Animated 2D Runner Character** with running, jumping, collision, and success animations.
- **Multiple Obstacle Categories**: boxes, rocks, barriers, roadblocks, rolling logs, falling branches, spikes, boulders, flying birds, lasers, drones, and a Level 6 boss finale.
- **Scoring & Analytics**: base points, perfect-word bonus, combo bonuses, accuracy percentage, WPM, and 1–3 star ratings.
- **3-Life System** with temporary invulnerability after collisions and full game state management.
- **Web Audio API Sound & Music** with independent SFX and music toggles.
- **Persistent Progress** via LocalStorage (unlocked levels, completed levels, high scores, stars, audio settings).
- **Responsive Design** with tap-to-type mobile input support.

## Six Levels

| # | Level Name | Environment | Difficulty | Obstacles |
|---|---|---|---|---|
| 1 | Beginner Run | Green Countryside | Very Easy | 10 |
| 2 | City Dash | Modern City Streets | Easy | 15 |
| 3 | Forest Survival | Dense Forest | Medium | 20 |
| 4 | Desert Challenge | Scorching Dunes (Sandstorm) | Hard | 25 |
| 5 | Sky Runner | Floating Sky Islands | Very Hard | 30 |
| 6 | Final Typing Master | Futuristic Neon City (Boss Finale) | Expert | 35 + Boss |

## Controls

| Key | Action |
|---|---|
| `A–Z` | Type the displayed word to clear the active obstacle |
| `Space` / `↑` | Jump |
| `P` / `Esc` | Pause / Resume |
| `R` / `Enter` | Retry after Game Over |

## Scoring System

- Word cleared: **+100 points**
- Perfect word (no mistakes): **+50 bonus points**
- Combo bonus: up to **+150 points**
- Special boss obstacle: **+300 bonus points**
- Level complete: **+500 bonus points**
- Flawless level (no lives lost): **+250 bonus points**
- **Accuracy** = `(Correct Characters / Total Characters Typed) × 100`
- **WPM** = `(Correct Characters / 5) / Elapsed Minutes`

## Technology Stack

- HTML5 & HTML5 Canvas
- CSS3 (responsive layouts, glassmorphism UI, animations)
- Vanilla JavaScript (ES Modules)
- Web Audio API
- LocalStorage

## How to Run

Open `index.html` directly in any modern web browser, or serve the folder locally:

```bash
npx serve .
```

## Project Structure

```text
typing-runner/
├── index.html
├── README.md
├── .gitignore
├── css/
│   ├── style.css
│   ├── game.css
│   └── responsive.css
├── js/
│   ├── main.js
│   ├── game.js
│   ├── player.js
│   ├── obstacles.js
│   ├── typing.js
│   ├── levels.js
│   ├── scoring.js
│   ├── audio.js
│   ├── storage.js
│   └── ui.js
└── assets/
    ├── images/
    ├── sounds/
    └── backgrounds/
```

## 20-Milestone Git Development Roadmap

1. `Initialise Typing Runner project structure`
2. `Build main menu and navigation interface`
3. `Implement HTML5 Canvas game engine`
4. `Add animated runner character and movement`
5. `Implement real-time typing and word validation`
6. `Add obstacle spawning and collision detection`
7. `Implement scoring accuracy and combo mechanics`
8. `Complete Level 1 Beginner Run gameplay`
9. `Implement Level 2 City Dash gameplay`
10. `Implement Level 3 Forest Survival mechanics`
11. `Implement Level 4 Desert Challenge`
12. `Implement Level 5 Sky Runner gameplay`
13. `Implement Level 6 Final Typing Master challenge`
14. `Add six-level progression and unlocking system`
15. `Implement health lives and game state management`
16. `Add audio effects music and gameplay animations`
17. `Complete gameplay HUD and result screens`
18. `Add persistent progress and responsive game layouts`
19. `Test optimize and fix complete six-level gameplay`
20. `Release complete Typing Runner six-level game`

## Future Enhancements

- Online leaderboards and player profiles
- Custom word lists and themed packs
- Ghost runner replays and daily typing challenges
