# Trigger Tracker — Devlog Report

## The Game
Trigger Tracker is a 2D top-down arena shooter built in pure Java Swing with SQLite-backed player accounts, a highscore leaderboard, and a skin shop. You move around a fixed `1000×700` arena with `WASD`, aim with the mouse, and click to shoot down escalating waves of enemies and bullet-ring bosses.

- **Genre:** Top-down arena shooter / wave survival
- **Core Loop:** Log in (or play as Guest) → survive hand-scripted and scaling waves → score points (`+10` per enemy, `+100` per boss) → die → score converts to coins (`score / 10`) → buy player skins in the Skin Vault → chase the Top 10 leaderboard
- **Target Platform:** Desktop (Java / Swing, fixed window)
- **Current State:** Playable WIP / finished prototype (`git log` ends on `245ca4f Finished Game`, though a few features like `SplitterBoss` and persistent skin loading on login are half-wired)
- **Vibe:** Clean, dark-slate arcade UI (`#181a20` menus, rounded borders, subtle pulsing title) paired with fast, crunchy arcade feedback—screen shake, fading blast sprites, and red damage flashes

---

## Project Layout
Everything sits in a flat root directory (`.java` sources, compiled `.class` files, and the Eclipse `.project`/`.classpath` configs together). There is no `src/` or `bin/` separation.

| Area | Key Files | Role |
|---|---|---|
| Entry & Windows | `LoginWindow.java`, `GameMain.java`, `StartMenuPanel.java` | Auth gate, main `JFrame`, animated start menu |
| Gameplay & Loop | `GamePanel.java`, `WaveManager.java`, `Player.java`, `Bullet.java`, `Explosion.java` | 60 FPS Swing `Timer` loop, collision, HUD, pause/game-over, wave spawning |
| Enemies & Bosses | `Enemy.java`, `FastChargerEnemy.java`, `RangedShooterEnemy.java`, `Boss.java`, `SplitterBoss.java` | Chaser, fast rusher, ranged kiter, orb-burst boss, unused splitter boss |
| Assets | `SpriteManager.java`, `assets/*.png` | One-shot classpath sprite loading via `ImageIO.read` |
| Persistence & Meta | `DatabaseManager.java`, `LeaderboardWindow.java`, `ShopWindow.java`, `game.db`, `sqlite-jdbc-3.50.3.0.jar` | Local SQLite DB, Top 10 table, 4-skin shop |
| Stray / Legacy | `New Text Document.txt`, `Nptel.java`, `launch.json`, `settings.json`, `hs_err_pid26660.log` | Old JavaFX prototype, unrelated Swing snippet, stale IDE configs, JVM crash log |

**Screen / State Flow**
`LoginWindow` (Login / Register / Guest) → `GameMain` (loads sprites once) → `StartMenuPanel` (`NEW GAME`, `LEADERBOARD`, `SHOP`, `QUIT GAME`, Account/Logout button) → `GamePanel` (Playing ⇄ `ESC` Pause Menu ⇄ Game Over → `ENTER` restart or `Main Menu`). Starting a new game also pops open `LeaderboardWindow` alongside the game frame.

**Dependencies**
Only the standard JDK (`javax.swing`, `java.awt`, `javax.imageio`, `java.sql`) plus `sqlite-jdbc-3.50.3.0.jar`.

---

## Why This Approach
- **Swing over JavaFX:** `New Text Document.txt` is an old JavaFX `Canvas` + `AnimationTimer` prototype, and `launch.json` / `settings.json` still point to `C:/Users/Ankit Mandal/javafx-sdk-24.0.2/lib`. Moving to Swing dropped the external SDK setup so the whole game only needs a JDK and the SQLite JAR.
- **Single Swing `Timer` Loop:** `GamePanel` drives both logic and rendering off one `new Timer(16, this)` (~60 FPS) on the Event Dispatch Thread. For a small 2D shooter, that avoids multithreading headaches and keeps painting simple, though it ties physics directly to frame ticks instead of delta time.
- **Centralized Static Sprites:** `SpriteManager` loads every image once on startup into `public static BufferedImage` fields, with colored rectangle/oval fallbacks in `Player`, `Enemy`, `Bullet`, `Boss`, and `Explosion` if a sprite fails to load.
- **Embedded SQLite:** Shipping `sqlite-jdbc-3.50.3.0.jar` with a local `game.db` gives instant accounts, leaderboards, and a skin shop without spinning up a server.

---

## How It Works
1. **Boot & Login:** Both `GameMain.main()` and `LoginWindow.main()` launch `LoginWindow`. Logging in or registering checks SQLite via `DatabaseManager`; clicking **Play as Guest** passes `username = "Guest"` and `db = null`.
2. **Menu & Assets:** `GameMain` calls `SpriteManager.loadSprites()` and mounts `StartMenuPanel`, which runs its own `30 ms` `Timer` to scroll `/assets/bg.png` vertically and pulse the `"TRIGGER TRACKER"` title scale between `0.97` and `1.04`.
3. **Player Control & Physics (`Player.java`):** `WASD` applies axis acceleration (`0.3` per tick), friction (`0.05`) only kicks in when no key is pressed on that axis, speed clamps to `6`, and position clamps inside `GamePanel.WIDTH × HEIGHT` (`1000×700`). Rotation tracks `mouseX, mouseY` via `Math.atan2`.
4. **Shooting (`GamePanel.java`, `Bullet.java`):** On `mousePressed`, a `Bullet` spawns at the player's perimeter edge facing the click at speed `10` (`8×8`). Bullets are updated and culled when off-screen.
5. **Wave Progression (`WaveManager.java`):**
   - Waves 1–9 are hand-tuned: Wave 1 starts with 5 basic enemies; Wave 3 adds `FastChargerEnemy`; Wave 4 drops the first `Boss`; Wave 5 introduces `RangedShooterEnemy`; Wave 8 spawns 2 bosses with mixed escorts.
   - Wave 10+ scales procedurally (`10 + wave*2` normal, `5 + wave*2` ranged, `3 + wave*2` charger) and adds a boss whenever `wave % 3 == 0`, `% 6 == 0`, and `% 9 == 0`.
   - Enemy subclasses are spawned off-screen (`±50 px`) via reflection (`getDeclaredConstructor(int.class, int.class).newInstance(...)`).
6. **Combat & Collisions (`GamePanel.java`):**
   - Iterates `ArrayList`s backwards to safely remove entries on hit.
   - Player bullet vs. enemy: instant kill, `+10` score, spawns `Explosion`, sets `screenshakeFrames = 12`.
   - Player bullet vs. boss: deals `10` damage (50 hits to kill a `500` HP boss), spawns `Explosion`, sets `screenshakeFrames = 15`. Dead bosses grant `+100` score.
   - Enemy contact vs. player: `20` damage, removes enemy, triggers red damage flash + shake.
   - Boss orbs / ranged enemy bullets vs. player: `10` damage each.
7. **Game Over & Persistence:** When `player.health <= 0`, `gameOver` flips on, `bosses.clear()` runs, and on the next tick `saveStatsAndStop()` updates `highscore` (if beaten) and adds `score / 10` coins for non-Guest accounts before stopping the timer.

---

## Art, Audio & UI
- **Visual Style:** Top-down 2D sprites rotated dynamically toward the cursor (player) or toward the player (enemies and bosses). Backgrounds and menu buttons sit in a dark navy-slate palette.
- **VFX & Juice:**
  - `Explosion`: 24-frame fading `blast.png` (`60×60`) drawn with `AlphaComposite`.
  - Screen shake: random `±4 px` `Graphics2D` translation during `screenshakeFrames`.
  - Damage flash: full-screen translucent red overlay decaying over `10` frames.
  - Boss spawn/defeat: expanding fading yellow circle on spawn (60 frames), repeating explosion bursts on defeat (60 frames).
- **Audio:** None currently in the repo—no `javax.sound.sampled` hooks or audio files `[Unverified from repo if planned]`.
- **UI & HUD:**
  - In-game HUD shows `Player: <username>` and `Score: <score>` top-left, a `150×20` red health bar top-right, and a `400×20` boss health bar bottom-center.
  - `ESC` opens a centered dark-gray pause box (`Resume` / `Main Menu`), navigated with `W`/`S` or Arrow keys + `ENTER`.
  - Separate Swing frames handle `LoginWindow`, `LeaderboardWindow`, and `ShopWindow`.
- **Asset Organization:** All images live flat in `assets/`. A few files in there aren't referenced anywhere in code: `menu_background.png` (~2.8 MB), `bg.png~` (backup), `boss.png`, `enemy.png`, and `hncgaAk7R1ScfFU096FgIQ.png`.

---

## Rough Edges & Risks
- **Leaderboard hammering SQLite at 60 FPS:** `LeaderboardWindow.java` has a comment saying `// Refresh every 5 seconds (5000 ms)`, but the actual timer is `new Timer(16, e -> loadData())`. Since `StartMenuPanel` opens `LeaderboardWindow` automatically on **New Game**, it runs a full DB query on the Swing EDT 60 times a second during gameplay.
- **Double boss health bar:** Both `GamePanel.drawCombinedBossHealthBar()` and `Boss.draw()` draw a `400×20` red bar at the exact same bottom-center coordinates.
- **Logout NPE waiting to happen:** `StartMenuPanel.handleLoginLogout()` calls `updateLoginButton()`, which touches the uninitialized `loginButton` field.
- **Frame-per-enemy console spam:** `Enemy.draw()` prints `"Drawing enemy at: x, y"` to `System.out` on every frame for every normal enemy.
- **Selected skin doesn't persist across sessions:** `ShopWindow` saves `selected_skin` to SQLite, but `SpriteManager.loadSprites()` always sets `selectedPlayerSprite = playerDefaultSprite` on launch. You have to re-open the shop to re-equip it.
- **Unfinished `SplitterBoss` bugs:** It's never spawned in `WaveManager`, its `splitHealthThreshold = maxHealth / 2` runs *before* the constructor lowers `maxHealth` from `500` to `450` (leaving threshold at `250`), and `GamePanel` never checks bullet/player collisions against `miniBosses` or their orbs.
- **Fragile wave counter & damage flash:** `WaveManager.updateWave()` checks `allBossesDead` after `GamePanel.updateBosses()` has already removed dead bosses, so `bossesDefeated` rarely increments. Also, `RangedShooterEnemy.checkBulletCollision()` deals damage without calling `triggerDamageFlash()`.
- **Window size jump:** `StartMenuPanel` is `1024×576`, while `GamePanel` is `1000×700`, so `pack()` snaps the window dimensions on transition.
- **Plaintext passwords & DB connections:** `DatabaseManager` stores passwords in plaintext, runs duplicate `ALTER TABLE` blocks on startup, opens a fresh `Connection` per call (nesting two connections inside `updateHighscore`), and uses `skins.contains(skinId)` instead of token matching in `buySkin`.
- **No aim update on mouse drag:** `GamePanel` listens to `mouseMoved` but not `mouseDragged`.
- **Repo clutter:** Compiled `.class` files, `game.db`, `hs_err_pid26660.log`, `Nptel.java`, `New Text Document.txt`, and unused image files are all sitting in the project root/assets.

---

## Status & Next Steps
**What's working**
- Full login / register / guest flow backed by SQLite
- Smooth velocity-based `WASD` movement with mouse aiming and firing
- 3 distinct enemy types + `Boss` with spawn/defeat animations and escalating orb rings
- Hand-scripted waves 1–9 plus endless scaling for wave 10+
- Pause menu, game-over restart loop, screen shake, blast fade, and damage flash
- Top 10 leaderboard and working 4-skin Skin Vault economy

**Most logical next steps**
1. Fix `LeaderboardWindow`'s timer from `16` ms to `5000` ms (and stop auto-spawning it when clicking **New Game**).
2. Load `db.getSelectedSkin(username)` inside `GameMain` / `LoginWindow` right after login so bought skins stay equipped.
3. Remove the `System.out.println` inside `Enemy.draw()`, delete the duplicate health bar in `Boss.draw()`, and remove the dead `loginButton` reference in `StartMenuPanel`.
4. Wire `SplitterBoss` properly into `WaveManager` (fixing the `splitHealthThreshold` order and adding `miniBosses` collision checks) or remove it until ready.
5. Add basic sound effects (shoot, hit, explosion, boss spawn, button click) and hash passwords in `DatabaseManager` if sharing builds.
6. Clean up the repo layout: move sources into `src/`, add a `.gitignore` for `*.class`, `hs_err_*.log`, and `*.png~`, and drop `Nptel.java` / `New Text Document.txt`.

---

## Accounts, Save System & Shop
`DatabaseManager` manages a single `users` table in `game.db`:
- `id` (PK autoincrement)
- `username` (UNIQUE)
- `password` (plaintext `TEXT`)
- `highscore` (`INTEGER`, default `0`)
- `currency` (`INTEGER`, default `0`)
- `purchased_skins` (comma-separated `TEXT`, e.g., `skin1,skin2`)
- `selected_skin` (`TEXT`, default `'default'`)

**Skin Vault (`ShopWindow.java`)**

| Display Name | `skinId` | Cost | Sprite |
|---|---|---|---|
| Default | `default` | 0 | `Player1.png` |
| Player2 | `skin1` | 100 | `Player2.png` |
| Player3 | `skin2` | 200 | `Player3.png` |
| Player4 | `skin3` | 300 | `Player4.png` |

---

## Enemy & Boss Roster

| Class | Size | Speed | HP | Behavior & Damage |
|---|---|---|---|---|
| `Enemy` | `40×40` | `1.6` | 1-hit | Direct chase toward player; `20` contact damage |
| `FastChargerEnemy` | `32×32` | `4.0` | 1-hit | Fast direct rusher; `20` contact damage |
| `RangedShooterEnemy` | `36×36` | `1.2` | 1-hit | Keeps `120–180 px` distance, fires speed-`6` bullet every `80` ticks (`10` dmg) |
| `Boss` | `100×100` | `1.0` | `500` | Slow chase; fires `20–30` orb ring every `60` ticks (more orbs as HP drops, speed `4`, `10` dmg) |
| `SplitterBoss` *(unused)* | `90×90` | `1.0` | `450` | Extends `Boss`; spawns two `50×50` / `120` HP `MiniBoss`es at low HP |

---

## Controls
- **Move:** `W` / `A` / `S` / `D`
- **Aim:** Mouse cursor
- **Shoot:** Mouse click (any button, semi-auto)
- **Pause / Resume:** `ESC`
- **Pause Menu:** `W`/`S` or Arrow Up/Down + `ENTER`
- **Restart (Game Over):** `ENTER`