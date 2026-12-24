# Mr. M — Devlog Report

## 1. The Game

**Mr. M** (by AM Games Studio, `bundleVersion: 1.02`) is a 2D arcade minigame gauntlet built in Unity `2022.3.48f1`. Instead of one long campaign, it throws you into a back-to-back pair of short arcade rounds chosen at random—or lets you pick a single mode straight from the main menu dropdown.

The four playable modes in the build:
- **P** (`P.unity`): A vertical platformer climb. Jump up procedurally stacked platforms, dodge patrolling bees at higher badge tiers, and grab the crown at the top before the timer runs out.
- **Bug Smash** (`Bug_Smash.unity`): A top-down arena scramble. Walk around squashing cockroaches (`+1` point) and mice (`+5` points) while racing an AI bot (`Bot.cs`) and dodging snakes that stun you for a second.
- **Magma Douge** (`Magma Douge.unity`): A 2D survival/dodge arena. Falling magma balls explode on impact with each other, spinning magma chains periodically drop in, and touching magma sends you straight to `Loose.unity`.
- **Sand Run** (`Sand Run.unity`): A side-scrolling auto-runner. You sprint right automatically, jumping and fast-falling past 15 randomly spaced obstacles to reach the win trigger.

- **Target platform:** Built and controlled like a PC/desktop game (keyboard movement, `Escape` pause, `Cursor.visible` management, desktop resolution dropdown). `com.unity.ads`, `com.unity.purchasing`, and `Assets/Resources/BillingMode.json` (`"androidStore":"GooglePlay"`) are present in the project, but none of the C# scripts call ads or IAP APIs.
- **Current state:** Playable WIP / early release-style indie prototype (`1.02`), with a full win/loss/badge loop, rough edges, and leftover scenes/scripts from earlier iterations.
- **Core vibe:** Scrappy, fast, slightly chaotic 2D arcade minigames with hand-picked audio effects (squishes, thunder, blasts, fanfare trumpets, and even a suspiciously named `086424_small-realpoot106wav-37403.mp3`), chalkboard/eraser and sci-fi fonts, and a badge-driven progression grind.

---

## 2. Project Layout

The Unity project lives inside the nested folder `Mr.-M/` under the workspace root. Everything custom sits directly under `Assets/` with flat subfolders—no asmdefs, no namespaces, and no script subdirectories.

| Folder | What's Inside |
| --- | --- |
| `Assets/Scripts/` | All 47 gameplay, spawner, UI, audio, and flow scripts (flat folder) |
| `Assets/Scenes/` | 13 build scenes (`MainMenu`, `P`, `Bug_Smash`, `Magma Douge`, `Sand Run`, `Win`, `Loose`, `Loading`, `Loading2`, `Login`, `FD`, `Black`, `Testing_Phase`) |
| `Assets/Anim/` | 94 animation clips and Animator controllers (player, bee, cockroach, bot, magma, crusher, electric barrier, thunder, etc.) |
| `Assets/Images/` | Sprites, backgrounds, UI graphics, blood stains, magma ball frames, pipe/platform sprites, and one unused default image effect shader (`NewImageEffectShader.shader`) |
| `Assets/Audios/` | 26 SFX and music tracks (menu music, mode tracks, bug smash, blasts, thunder, mouse squeaks, fanfare) |
| `Assets/Fonts/` | `E1234` (regular/italic) and `EraserDust`/`EraserRegular` plus license files |
| `Assets/Tiles/` | 5 2D Tilemap assets (`PIPE3`, `TILE`, etc.) |
| `Assets/Resources/` | `BillingMode.json` |
| `Assets/TextMesh Pro/` | Bundled TMP package resources and example scenes |

### Entry Point & Scene Flow
`EditorBuildSettings.asset` lists `Assets/Scenes/MainMenu.unity` at index 0. From there:
1. **Gauntlet mode** (dropdown index `0`): `Main_menu.cs` picks two distinct random scenes from `{"P", "Bug_Smash", "Magma Douge", "Sand Run"}`, stores the second one in `PlayerPrefs` (`"map"`), sets `"Bge" = 1`, `"lap" = 0`, and loads the first. Winning the first round (`lap == 0`) flips `"lap" = 1` and loads `"map"`. Winning the second sends you to `Win.unity`.
2. **Single-mode practice** (dropdown indices `1`–`4`): Sets `"Bge" = 0` and `"lap" = 1`, so one win goes straight to `Win.unity` without awarding a badge.
3. **Win / Loose / Return**: `Win.cs` awards badges and stars. `BTMM.cs` bounces back to `MainMenu` after 2 seconds (and `Delay_Change.cs` loads a configurable scene `s` after 3 seconds).
4. **Legacy / side scenes**: `FD.unity`, `Black.unity`, `Loading.unity`, `Loading2.unity`, `Login.unity`, and `Testing_Phase.unity` are all still in Build Settings. `FD.cs`, `Black.cs`, and `Nxt_phs.cs` still reference `"Platformer1_1"`, `"Platformer2_1"`, etc., which are not in `EditorBuildSettings.asset`.

### Key Packages & Pipeline
From `Packages/manifest.json`: Built-in Render Pipeline (no URP/HDRP), `com.unity.2d.sprite`, `com.unity.2d.tilemap`, `com.unity.ugui`, `com.unity.textmeshpro` (3.0.7), `com.unity.timeline` (1.7.6), `com.unity.ads` (4.4.2), `com.unity.purchasing` (4.11.0), `com.unity.analytics` (3.8.1), and `com.unity.ai.navigation` (1.1.5).

---

## 3. Why This Approach

This project clearly favors **speed of iteration and getting playable modes working fast** over formal architecture:
- **Flat scripts + `MonoBehaviour` + `Invoke`:** Every spawner, cooldown, auto-destroy, and delayed scene switch uses `Invoke(...)` instead of state machines or object pools. Fast to wire up when you're prototyping four completely different minigames solo.
- **`PlayerPrefs` as a universal bus:** Instead of building a `GameManager` singleton or ScriptableObject event system, almost every scene reads and writes directly to `PlayerPrefs`—for pause state, countdown timers, scores, current gauntlet round, and unlocks. Zero scene-wiring bugs when jumping straight into a scene in the Editor.
- **Built-in 2D + legacy UGUI:** Simple sprite rendering, 2D physics colliders, and `UnityEngine.UI.Text` / `Dropdown` / `Slider`. Low overhead, zero pipeline setup friction, easy to tweak in the Inspector.
- **Separate movement scripts per mode:** Rather than one bloated player controller trying to handle platforming, top-down 8-way walking, and auto-running, the project splits them into `Player_Movement`, `Player_Movement2`, and `Player_Movement3`.

The obvious trade-off is maintainability: once four modes share tags, `PlayerPrefs` keys, and `Nxt_phs.cs`, changes in one place quietly affect the others.

---

## 4. How It Works

### Player Controllers & Movement
- **Platformer / Magma Dodge (`Player_Movement.cs`)**: Horizontal velocity via `Input.GetAxis("Horizontal")` × `speed`, jumps on `W`/`Space` using `AddForce(Vector2.up * jump)` gated by `isJumping` and a `0.5s` `Invoke` cooldown (`j`), fast-fall on `S`/`DownArrow`, and sprite flip via hardcoded `localScale` (`±0.43778f`). Bouncing off `"Mouse"` applies a `1000f` impulse knockback.
- **Top-down Bug Smash (`Player_Movement2.cs`)**: 8-directional movement via `Horizontal`/`Vertical` axes, snapping Z rotation to 45° increments. Also handles HUD text updates for both player (`"Point1"`) and bot (`"Point2"`) scores, and increments `"Point1"` on collisions with `"Cocroach"` (`+1`) and `"Mouse"` (`+5`).
- **Auto-runner (`Player_Movement3.cs`)**: Translates right every frame at `10f * PlayerPrefs.GetFloat("a") * Time.deltaTime`—so `"a"` doubles as the pause flag (`0f` freezes movement). Shares the same jump/fast-fall pattern as `Player_Movement`.
- **Dashing (`Dash.cs` & `Dash2.cs`)**: Both dash on `LeftAlt` for `0.2s` with a `1s` cooldown, emitting a `TrailRenderer`. `Dash.cs` also disables the player's `BoxCollider2D` during the dash and acts as an arena boundary clamp (`x > 9`, `x < -9`, `y < y`), pushing the player back in and temporarily disabling `Player_Movement`.
- **Knockback & Hazards (`KnockBack.cs`, `Nxt_phs.cs`)**: `Nxt_phs.cs` is the catch-all collision router across modes—handling `"win"`, `"magma"` (loads `Loose`), `"spike"` (respawns at `ac` and spawns a `pain` prefab), `"snake"` (disables `Player_Movement2` and triggers `stun` animation for `1s`), `"col1"`/`"col2"`/`"P1"`/`"P2"` bumpers, and legacy `"nxt_phs1"`–`"nxt_phs3"` / `"prv_phs"` / `"st_phs"` transitions.

### Mode-by-Mode Mechanics & Spawners
- **Vertical Climb (`PaltformSpanner.cs`, `Enemy.cs`, `Cam.cs`)**: On `Awake`, `PaltformSpanner` generates `5` to `40` platforms upward (based on `"Badge"`), places a final platform and `crown` on top, and positions up to 6 patrolling bees (`bee[]`) with home points (`st_pt[]`)—destroying whichever bees aren't unlocked yet for the player's badge tier. `Enemy.cs` chases the player if within `±6` units of its starting Y, otherwise flies back to `st_pt`. `Cam.cs` tracks only the player's Y axis.
- **Bug Smash (`Bug_Spawner.cs`, `Move_BugSpawner.cs`, `Bug.cs`, `Bug2.cs`, `Bot.cs`)**: Spawners drift horizontally between `x = -9.5` and `9.5` at a randomized speed. `Bug_Spawner` spawns bugs every `0.5s`, rats every `4.5s`, and snakes every `10f - SpawnTime` seconds. Bugs (`Bug.cs`) pick a random waypoint `pt[rand]`, freeze on hit, play death animation `D1`/`D2` and audio, then self-destruct after `1s`. Snakes/second-tier bugs (`Bug2.cs`) toggle 6 `CircleCollider2D`s based on hardcoded arena bounds (`-7.8 < x < 8`, `-3.6 < y < 3`). `Bot.cs` roams waypoints (`pt[]`), gets redirected back to index `26` every `2s`, and scores on `"Cocroach"`/`"Mouse"` collisions just like the player.
- **Magma Dodge (`Magma_Spawn.cs`, `Magma.cs`, `ChainMagma_Spawner.cs`, `Magma_Spawner.cs`, `Magma_Ball_Rotation.cs`)**: `Magma_Spawn` spawns falling magma balls from two spawn points (`sp[0]`, `sp[1]`) on a badge-scaled interval. `Magma.cs` scales each ball randomly (`0.4`–`0.7`), moves it toward `death`, and when two magma balls collide, spawns a `boom` prefab, plays blast audio, and has a 50/50 chance to respawn a new one (`Magmagen0` vs empty `Magmagen1`). `ChainMagma_Spawner` drops temporary magma chains that are destroyed after `3s`. `Magma_Ball_Rotation` spins obstacles via `Invoke("rot", 0.005f)`.
- **Sand Run (`Obstacle_Spawner.cs`, `Camer_fol.cs`)**: On `Awake`, spawns 15 random obstacles spaced `10`–`15` units apart along `+X`, then places the `win` object `7.5` units past the last obstacle. `Camer_fol` locks the camera at `(player.x + 5, 4, -10)`.

### Timers, Atmosphere & Cleanup
- **Countdown (`Timer.cs`, `Timer2.cs`)**: Both tick down `PlayerPrefs.GetFloat("ct")` every frame, start beeping 5 seconds before zero, and format as `M : S`. `Timer.cs` either loads `"Loose"` (when `t == "Loose"`) or advances/wins the gauntlet; `Timer2.cs` is specifically for Bug Smash and compares `Point1 > Point2` at timeout.
- **Environment & Cleanup**: `Cloud.cs` + `CloudScript.cs` drift background clouds, `Thunder.cs` spawns periodic lightning bolts with audio, `Rand_tree.cs` randomizes idle tree animation start times, and `Dest_Boom.cs` / `Dest_Pain.cs` auto-destroy spawned VFX prefabs.
- **Custom Shader (`Assets/Images/NewImageEffectShader.shader`)**: Literally Unity's default boilerplate hidden color-invert image effect shader (`col.rgb = 1 - col.rgb`). `[Unverified from repo whether any camera in a scene attaches it.]`

---

## 5. Art, Audio & UI

- **Visual style:** 2D sprite-based with 94 animation assets in `Assets/Anim/`, covering everything from the player's run/jump/dash/stun states to cockroach deaths, bees, magma balls, electric barriers, and thunder strikes. Visuals mix hand-assembled/custom PNGs, downloaded textures (`pexels-fwstudio-172276.jpg`), and WhatsApp-exported images (`IMG-20230417-WA000*.png`). Several PNGs still have UUID-style filenames in `Assets/Images/`.
- **Lighting & rendering:** Standard Built-in 2D sprite rendering with no custom lighting pipeline or post-processing packages in `manifest.json`.
- **UI & HUD flow:** Classic Unity `Canvas` + `UI.Text` / `Image` / `Dropdown` / `Slider`.
  - `Main_menu.cs` displays `Badge` and `Star` counts and hides three lock/reward overlay images (`i1`, `i2`, `i3`) once you hit `10000` stars, `50` badges, or play all four modes (`p`, `md`, `bs`, `sr`).
  - `Option_Menu.cs` toggles the options panel; `ResolutionControl.cs` populates fullscreen resolutions matching the current monitor refresh rate; `SoundManager.cs` binds a volume slider to `AudioListener.volume`.
  - `Pause_Menu.cs` listens for `Escape`, freezes `Time.timeScale = 0f`, sets `PlayerPrefs` `"a" = 0f`, and toggles cursor visibility.
- **Audio hooks:** Individual `AudioSource` components attached directly to gameplay objects (`jumpsound` in player scripts, `die` in `Bug`/`Bug2`, `blast` in `Magma`, `beep` in `Timer`/`Timer2`, `tud` in `Thunder`). `DontDestroy.cs` exists for persisting objects like background music across scene loads `[Unverified from repo which scene GameObject uses it]`.
- **Fonts:** Uses `E1234` (digital/arcade look) and `EraserDust`/`EraserRegular` (chalkboard look).

---

## 6. Rough Edges & Risks

There are a bunch of real, concrete bugs and footguns sitting right in the scripts:

- **`Player_Movement2.cs` velocity bug (lines 35–38):**
  ```csharp
  rb.velocity = new Vector2(speed * Movey, rb.velocity.y);
  Movex = Input.GetAxis("Horizontal");
  rb.velocity = new Vector2(speed * Movex, rb.velocity.x);
  ```
  The second line overwrites `velocity.x` and sets `velocity.y` to `rb.velocity.x` instead of `speed * Movey`, so vertical movement gets hijacked by horizontal speed!
- **Integer division bugs in `Win.cs` (lines 16, 20):** `PlayerPrefs.GetInt("Badge", 0) / 100` does integer division, so the bonus multiplier is `0` for anyone with fewer than `100` badges.
- **Filename/class mismatch (`Magma_Spawner.cs`):** The file is named `Magma_Spawner.cs`, but the class inside is `MagmaChain_Spawner` (separate from `ChainMagma_Spawner.cs`). Unity won't let you drag a script onto a GameObject cleanly when filename and class name don't match.
- **`Black.cs` loads the scene every single frame:** `Update()` unconditionally calls `SceneManager.LoadScene("Platformer1_" + ...)` every tick, on top of `Invoke("black", 1f)` in `Start()`.
- **`Invoke` inside `Update()` (`Dest_Boom.cs`, `Dest_Pain.cs`, `CloudScript.cs`):** Calling `Invoke("dest", ...)` inside `Update()` schedules a brand-new delayed call every frame until the object dies.
- **Impossible condition in `CloudScript.cs` (line 19):** `transform.position.x < 18f && transform.position.x > 19` can never be true, so clouds going off the right side never self-destruct.
- **Zero-op in `Bug2.cs` (lines 158–166):** On `"SA"` collision, `col[i].enabled = col[i].enabled;` does nothing (unlike `Bug.cs`, which negates it).
- **Hardcoded credentials in `Login.cs`:** There is a literal dev username/password check inside `Login.enter()`—fine for an old local prototype scene, definitely something to rip out before sharing builds.
- **Missing audio load on startup (`SoundManager.cs`):** `Load()` sets `volumeSlider.value` from `PlayerPrefs`, but doesn't apply it to `AudioListener.volume` until the slider actually moves.
- **Stale `PlayerPrefs` in `Update()`:** `Timer.cs` and `Timer2.cs` write `"ct"` to `PlayerPrefs` every single frame, and `Main_menu.cs` sets `Time.timeScale = 1f` and updates UI text every frame. On disk-backed platforms, writing `PlayerPrefs` in `Update()` is unnecessary overhead.
- **Empty/stubbed scripts:** `Mag_Spawner.cs` and `Points.cs` are empty `MonoBehaviour` templates; `Destory.cs` (typo) has most of its logic commented out.
- **`Bot.cs` hardcoded index & timer overlap:** `returnPoint()` hardcodes `rand = 26`, which will throw `IndexOutOfRangeException` if `pt` has fewer than 27 elements. Also, `ChangePath()` runs independently every `1.5s`, fighting with `returnPoint()`.
- **`Move_BugSpawner.cs` randomizes speed every frame:** `speed = Random.Range(1.1f, 5.5f)` inside `Update()` makes the spawner jitter rather than smoothly varying pace.
- **`Magma_Ball_Rotation.cs` uses `Invoke("rot", 0.005f)`:** High-frequency `Invoke` instead of frame-rate-independent rotation in `Update()` (`transform.Rotate(...)`).
- **Missing scenes referenced in code:** `Platformer1_1`, `Platformer2_1`, and `Platformer3_1` are referenced in `Nxt_phs.cs`, `Black.cs`, and `FD.cs` but don't exist in `EditorBuildSettings.asset`.
- **Single-frame `Time.timeScale` / `a` mismatch:** `Pause_Menu.quit()` sets `PlayerPrefs "a" = 0f` and loads `MainMenu`, relying on `Main_menu.Update()` to restore `Time.timeScale = 1f`. Meanwhile `FD.cs` sets `Time.timeScale = 0f` and then calls `Invoke("fd", 5f)`—and `Invoke` is scaled by `Time.timeScale`, so the auto-advance timer never ticks (only pressing `Space` escapes it).
- **Double `LoadScene` in `FD.cs` (lines 22–23):** Calls `LoadScene("Black")` and immediately calls `LoadScene("Platformer1_...")` on the next line.
- **Build ID still default:** `ProjectSettings.asset` still has `Standalone: com.Company.ProductName`.

---

## 7. Status & Next Steps

### What's Working
- Main menu with random 2-round gauntlet mode, single-mode practice dropdown, badge/star tracking, and 3 unlock indicators.
- All four minigame scenes (`P`, `Bug_Smash`, `Magma Douge`, `Sand Run`) have complete gameplay loops, spawners, timers, and win/loss routing.
- Pause menu (`Escape`), resolution selector, and volume slider UI are wired up.
- 94 animation assets and 26 audio assets give every mode distinct visual and sound feedback.

### What's Rough or Stubbed
- Legacy platformer-chain scenes (`FD`, `Black`, `Platformer1_x`–`3_x`) are half-removed and broken.
- `Mag_Spawner.cs` and `Points.cs` are empty stubs.
- `com.unity.ads` and `com.unity.purchasing` are installed but unused in code.
- `Login.unity` / `Login.cs` is an old hardcoded dev gate still sitting in Build Settings.

### Logical Next Moves
1. **Fix the immediate gameplay bugs:** `Player_Movement2.cs` Y-velocity overwrite, `Win.cs` integer division (`100f` instead of `100`), `CloudScript.cs` bounds typo, and `Bug2.cs` `"SA"` toggle.
2. **Pull `PlayerPrefs` out of `Update()`:** Keep countdown time (`ct`) and pause state (`a`) in memory (e.g., a lightweight static state class or `GameState` component), and only save `Badge`, `Star`, mode completion flags, and `musicVolume` when they actually change.
3. **Clean up Build Settings & dead code:** Drop `Login`, `FD`, `Black`, `Testing_Phase`, empty stubs (`Mag_Spawner`, `Points`), and rename `Magma_Spawner.cs` (or remove it if unused). Set a real application identifier.
4. **Fix `Invoke`-in-`Update` & frame-rate rotation:** Move `Dest_Boom`/`Dest_Pain` to `Start()` (`Destroy(gameObject, delay)`) and rotate magma balls in `Update()` with `Time.deltaTime`.
5. **Reorganize `Assets/Images/` & `Assets/Scripts/`:** Group sprites and scripts by mode (`Platformer/`, `BugSmash/`, `MagmaDodge/`, `SandRun/`, `UI/`) and replace UUID filenames before the project grows any larger.

---

## Extra: Save System & Global State

All persistence and cross-scene communication goes through `UnityEngine.PlayerPrefs`. There are no JSON files, binary saves, or ScriptableObject databases.

| Key | Type | Purpose |
| --- | --- | --- |
| `"Badge"` | int | Player badge count; scales difficulty across modes and unlocks `i2` at `>= 50` |
| `"Star"` | int | Currency/score; unlocks `i1` at `>= 10000` |
| `"Bge"` | int | `1` in random gauntlet mode (earns a badge on win), `0` in single-mode practice |
| `"lap"` | int | `0` = round 1 of gauntlet, `>= 1` = final round (triggers `Win` scene) |
| `"map"` | string | Name of the second random minigame in the current gauntlet |
| `"p"`, `"md"`, `"bs"`, `"sr"` | int | Set to `1` by `MODE.cs` when each mode is visited; unlocks `i3` when all four equal `1` |
| `"Point1"`, `"Point2"` | int | Live scores for player and bot in `Bug_Smash` |
| `"a"` | float | Movement/timer run flag (`1f` = active, `0f` = paused/frozen) |
| `"ct"` | float | Live countdown timer (written every frame by `Timer`/`Timer2`) |
| `"musicVolume"` | float | Master volume persisted by `SoundManager` |
| `"rn1"`, `"rn2"`, `"rn3"` | int | Legacy stage variant indices for unbuilt `Platformer1_x`–`3_x` scenes |

---

## Extra: Controls

All input uses Unity's legacy `Input` manager (`Input.GetAxis` / `Input.GetKeyDown`):
- **Move:** `WASD` or Arrow keys (`Horizontal` / `Vertical` axes)
- **Jump (`P`, `Magma Douge`, `Sand Run`):** `W` or `Space`
- **Fast-fall (`P`, `Magma Douge`, `Sand Run`):** `S` or `DownArrow`
- **Dash (`Dash` / `Dash2`):** `LeftAlt`
- **Pause / Resume:** `Escape`

---

## Extra: Difficulty Scaling

The game quietly uses your `"Badge"` count to ramp difficulty across modes:
- **P (`PaltformSpanner.cs`):** Platform count climbs from `5` (0–5 badges) up to `40` (71+ badges), timer scales between `60s` and `120s`, and bees unlock progressively at 11+, 31+, 36+, 51+, 56+, and 66+ badges.
- **Bug Smash (`Bug_Spawner.cs`):** Snake spawn interval shrinks by `Badge / 100f` seconds (capped at `-9s`, down to a `1s` minimum interval).
- **Magma Douge (`Magma_Spawn.cs`, `ChainMagma_Spawner.cs`):** Magma ball and chain spawn intervals shrink by `Badge / 100f` seconds (capped at `-5s` for balls and `-10s` for chains). Falling ball timer bonus adds `SpawnTime * 2` seconds.
- **Sand Run (`Obstacle_Spawner.cs`):** Adds `(int)(Badge / 10) + 5` seconds to `time.startingTime` (capped at `+25s`), while keeping obstacle count fixed at 15.

