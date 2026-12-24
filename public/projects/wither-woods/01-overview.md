# WitherWoods — Devlog Report

## 1. The Game
- **Genre**: First-person survival & psychological horror.
- **Core loop**: Explore dark, multi-terrain woods with a flashlight and compass, track down shifting portals guided by lightning strikes, survive three distinct mini-realms to gather crystals and skulls, open the Main Portal, and take down the final heart boss. There's also a separate Survival mode where you last as long as you can.
- **Target platform(s)**: PC desktop (16:9 fixed fullscreen resolutions from 1920x1080 down to 426x240 in `PauseMenu.cs`; legacy keyboard/mouse input via `Input.GetAxis` and `Input.GetButtonDown`). `[Unverified from repo]` whether Android/mobile builds are intended—`ProjectSettings.asset` still has default mobile fields and `FPS_Lock.cs` caps to 60 FPS with V-Sync off.
- **Current state**: **WIP / playable vertical slice**. All 7 core build scenes are wired up, the story flow from tutorial to boss fight exists in code, and there's a custom save/settings file, cheat code, and Survival unlock. At the same time, there are leftover test scenes, commented-out experiments, and a few obvious runtime bugs that need cleanup before shipping.
- **Core vibe**: Heavy fog-and-flashlight woods horror mixed with light fantasy/ritual elements—crystals, skulls, magic projectiles, glowing portals, thunder cues, and peeking entities in doorways.

## 2. Project Layout
The actual Unity project lives one level down inside `WitherWoods/WitherWoods/` on **Unity 2022.3.62f1**.

Key folders under `Assets/`:
- `Script/` — All 70 custom C# scripts (flat folder, no subfolders or namespaces).
- `Scenes/` — 9 `.unity` files total; 7 are enabled in `EditorBuildSettings.asset`.
- `Prefab/` — Core prefabs: `Creep1`, `Creep1 Variant`, `crystal`, `Bush_A`, `Bush_B`, `Dorrway_Portal`, `Maze_Portal`, `RedLightGreenLight_Portal`, `Magic Ball (1)`, `Explosion (1) Variant`, `location`, `Ind`.
- `Audio/` — Dialogue voice lines (`Dialouge1`–`Dialogue9`), footsteps, thunder, screams, growls, heartbeat, slime/fire/magic SFX, and ambience.
- `Animation/` — First-person hand/item states, jumpscares (`CreatureJumpScare`, `SpriteJumpScare`), peeking sprites, live indicator (`0`–`full`), compass, aim reticle, screen shake, and thundering spotlight.
- `Shaders/` — One custom shader: `AlwaysVisibleSprite.shader`.
- `Settings/` — 6 URP pipeline assets (`Very Low` through `Ultra`) plus matching ForwardRenderer assets.
- `UI/` — Menu button animations and `Resume.controller`.
- Third-party packs in `Assets/`: `Forst` (Conifers BOTD + CTI URP 14+), `Creep Horror Creature`, `Hovl Studio/Magic effects pack`, `Cool Visual Effects - Part 1`, `Day-Night Skyboxes`, `ProceduralTerrainPainter`, `fps-hands-rigged-by-evolvegames`, and `TextMesh Pro`.

### Build Scene Flow
| Scene | Role |
|---|---|
| `MainMenu` | Mode picker (`Story` → `tutorial1`, `Survival` → `Survival`). Unlocks cursor. |
| `tutorial1` | Teaches flashlight, compass, crystal pickup, and door exit with voiced dialogue (`d1`, `d2`). |
| `tutorial2` | Short voiced transition beat (`d3`). |
| `Forest` | Main open-woods hub with shifting portals, three mini-realm challenges, and the Main Portal ritual. |
| `LastLevel` | Final encounter: destroy the heart (`KillableEnemy`), break shields, manage ammo zones, survive spawned creatures. |
| `BadEnding` | Ending scene (`[Unverified from repo]` exact trigger conditions inside the scene file). |
| `Survival` | Timed survival mode (`SurvivalTimer`, `Survive`) gated by the `completed` flag in `settings.json`. |

*(Also sitting in `Assets/Scenes/` but not in Build Settings: `GameEntironment.unity`—with baked lightmaps, occlusion culling data, and a reflection probe—and `SampleScene.unity`.)*

### Main Packages (`Packages/manifest.json`)
- Rendering: `com.unity.render-pipelines.universal` 14.0.12, `com.unity.shadergraph` 14.0.12, `com.unity.visualeffectgraph` 14.0.12, `com.unity.postprocessing` 3.4.0, **and** `com.unity.render-pipelines.high-definition` 14.0.12 (still sitting in the manifest).
- Gameplay/World: `com.unity.ai.navigation` 1.1.6, `com.unity.terrain-tools` 5.0.6, `com.unity.animation.rigging` 1.2.1, `com.unity.cinemachine` 2.10.3, `com.unity.timeline` 1.7.7.
- UI/Tools: `com.unity.textmeshpro` 3.0.7, `com.unity.ugui` 1.0.0, `com.unity.recorder` 4.0.3, `com.unity.visualscripting` 1.9.4.

## 3. Why This Approach
- **URP over HDRP (despite both being installed)**: `PauseMenu.cs` uses `UnityEngine.Rendering.Universal` (`AntialiasingMode.FastApproximateAntialiasing`), `Assets/Settings/` is set up with 6 URP quality tiers, and the foliage pack (`Forst/CTI Runtime Components URP 14plus`) targets URP 14+. For a dark forest with lots of terrain grass, trees, and indie PC targets, URP is the practical call—giving easy access to `detailObjectDensity`, shadow toggles, and mipmap limits.
- **Flat scripts + Unity Inspector wiring**: Everything lives in `Assets/Script/` as small, single-purpose `MonoBehaviour`s hooked up in the Inspector rather than behind event buses or DI frameworks. Fast to prototype solo when you're juggling horror scares, puzzles, and boss phases at the same time.
- **Thunder as diegetic navigation**: Instead of plastering waypoints across a dark forest, `Thundering.cs` snaps a spotlight and particle burst 18 units ahead of the player in the direction of the active portal and plays a random thunder clip every 30 seconds (if the player is more than 20 units away). It doubles as horror atmosphere and a wayfinder.
- **Runtime NavMesh obstacle carving**: `SetTerrainObstacles.cs` reads `terrain.terrainData.treeInstances` at `Start()` and spawns a tiny carving `NavMeshObstacle` (capsule or box) for every tree so `NavMeshAgent` creatures navigate around painted terrain trees without needing hand-placed colliders.
- **Aggressive terrain & object culling**: `Culling.cs` toggles entire `Terrain` objects and colliders outside `355f`, and `VisualSettings.cs` lets you tune `detailObjectDistance` live in the editor (`[ExecuteAlways]`). Worth doing on multi-terrain forest maps, even if the current implementation has a catch (see Rough Edges).

## 4. How It Works
- **Player Rig**: `PlayerMovement.cs` drives a `CharacterController` with WASD + gravity (`speed = 12f`), `MouseLook.cs` handles clamped pitch (-90° to 90°) and body yaw with a locked cursor, and `FlashLight.cs` toggles the spotlight with button `"F"`, updating animator bool `holdLight` and dimming the HUD icon alpha between `1f` and `0.05f`.
- **Hiding & Stealth**: Walking into a `"Bush"` trigger sets `canHide = true`. Pressing `"Interact"` turns off the flashlight and sets `isHieding = true`. `CreatureAI.cs` notices if the flashlight stays on—it bumps detection range from `10` to `20` and forces `isHieding = false`.
- **Inventory & Ritual Loop**: `PlayerInventory.cs` tracks `hasCrystal`, `hasCrystal1`, and `hasSkull` booleans—only one can be held at a time—and swaps active held objects under the camera. `LinearStory.cs` waits until `hasCrystal` is true before enabling `PortalSpawner`. Once you haul **6 skulls and 3 crystals** (`count == 6 && count1 == 3`) back to `ActivateMainPortal.cs`, it raycasts for `"Place_Skull"` / `"Place_Crystal"` slots and unlocks the Main Portal to `LastLevel`.
- **Shifting Portals**: `PortalSpawner.cs` picks non-adjacent terrains away from the player, checks local flatness with `IsAreaFlatEnough()`, spawns each portal prefab with a 10-second stagger, fires `Thundering`, and relocates portals on a loop (`t = 300s`). Entering one runs `TeleportPlayer.cs`, which disables `CharacterController`, teleports to a named scene object (`ForestSpawnPoint`, `MazeSpawnPoint`, `DoorwaySpawnPoint`, or `A`), toggles thunder/timers, and re-enables the controller 0.1s later.
- **The Three Mini-Realms**:
  - *Infinite Doorway*: `InfiniteDoorWay.cs` routes all portals to `"DoorwaySpawnPoint"` except one random exit to `"ForestSpawnPoint"`. `DoorwayWaveContoller.cs` triggers 5 peeking sprite animators when you enter the corridor, while `WaveContoller.cs` cycles `Wave1`–`Wave3` and jumpscares/teleports you back out at `count == 4`.
  - *Timed Maze*: `MazeTimer.cs` counts down `100f` seconds on a TMP readout. If it hits zero, it sets `wc.count = 4`, teleports you to `spawnPoint`, and spawns a replacement portal elsewhere.
  - *Red-Light / Green-Light Realm*: `RedLightGreenLightPortal.cs` asks you to hold `"Interact"` for 2 seconds on 3 `"magicalOrb"` triggers to open the exit. Meanwhile, `CreatureAi2.cs` alternates between eating and investigating—if you move more than `0.2f` during investigation (`a == true`), it chases and jumpscares you.
- **Enemy Roster**:
  - `CreatureAI.cs` — Main forest stalker using `NavMeshAgent` (`speed = 6.3f` chasing, `3f` sniffing). Tracks a shared `"Location"` target updated every 3s, wanders randomly when the player hides, enables `FootSteps_AudioManager` within `70f`, and triggers `CreatureJumpScare` + `PlayerDeath.count++` within `2f`.
  - `SpritAI.cs` — Weeping-angel style entity: stops dead (`agent.isStopped = true`, `anim.speed = 0`) if the player's flashlight is on and looking at it (`Vector3.Dot > 0.5f`). Touching it (`< 2f`) kicks `wc.count = 4`.
  - `Enemy` abstract base class — `StunnableEnemy.cs` freezes `CreatureAI` for `stunTime = 3f` on hit (silencing its footsteps too), while `KillableEnemy.cs` tracks HP and destroys itself at `<= 0` (used for the final heart).
- **Final Boss & Combat**: In `LastLevel`, `Shooting_Mechanics.cs` fires raycast-aimed physics projectiles (`Projectile.cs`, `damage = 10f`, `ammo` max `30`, `10` per shot) after a `0.5s` windup coroutine. Ammo slowly regenerates inside `"zone1"` (`0.1/s`) and `"zone2"` (`2/s`). `LinearStory2.cs` waits until the heart takes `10` damage, then enables `EnemySpawnner.cs` (keeps up to `maxCreatures = 5` active) and `DeActivateShield.cs` (spawns 10 orbs that you hold `"Interact"` on for 3s via `BreakProtection.cs` to drop the shield for 50 seconds). `DifficultyCurve.cs` escalates by enabling `creep1`, `creep2`, `creep3`, and unlocking the shooter as `amp.count1` climbs from 1 to 3. `EndGame.cs` triggers the win screen when `heart == null`.

## 5. Art, Audio & UI
- **Visual Style & Lighting**: Dark conifer forest (using `Forst/Conifers [BOTD]` and `CTI URP 14plus` wind/foliage shaders), `Day-Night Skyboxes`, baked lightmaps/occlusion in `GameEntironment`, and Hovl Studio / Cool Visual Effects particles for portals, crystals, magic balls, and explosions.
- **Custom Shader**: `Assets/Shaders/AlwaysVisibleSprite.shader` renders transparent overlay sprites with `Queue="Overlay"`, `ZTest Always`, `ZWrite Off`, `Lighting Off`, and `Cull Off`—ideal for world indicators or peeking eyes that need to punch through fog and geometry.
- **Audio Hooks**: 3D/pitch-randomized footsteps via `FootSteps_AudioManager` (`pitchRange` 0.95–1.05, driven by frame-to-frame distance > `0.01f`), randomized thunder clips in `Thundering.cs`, pitch-randomized shooting audio (`0.5f`–`1.5f`), and subtitle-synced dialogue clips (`d1`/`dt1`, `d2`/`dt2`, `d3`/`dt3`, `d5`/`dt5`).
- **UI & HUD**:
  - Diegetic/minimal HUD: compass (`Campas.cs` and `PortalCompass.cs`), flashlight icon fading on toggle, animated crosshair (`Aim` controller with `excited` bool), radial fill bars for ammo, shield-breaking, and red-light/green-light orbs, plus animated heart/lives indicator (`0`–`full`).
  - Pause/Options menu (`PauseMenu.cs`): audio on/off (toggles `AudioListener`), soft/hard/no shadows (also drops main light intensity from `0.7f` to `0.2f` with shadows off), FXAA toggle, terrain detail density, texture mipmap limit, 16:9 resolution dropdown, and mouse sensitivity.

## 6. Rough Edges & Risks
- **Per-frame heavy calls**:
  - `TeleportPlayer.cs` calls `Set()`—which runs `GameObject.Find(SpawnPoint)`—inside `Update()` every single frame.
  - `PauseMenu.cs` calls `LoadSettings()` (disk read + `JsonUtility.FromJson` + re-applying all graphics settings) every single frame when `locked != null`, and reads/writes `settings.json` every frame while `panel.activeSelf`.
  - `PauseMenu.cs` also reads `settings.json` on the `"withergod"` cheat code without checking `File.Exists(filePath)` first.
- **Silent bugs**:
  - `PlayerInventory.cs` defines `void OnTrigger(Collider other)`—Unity never calls that (it should be `OnTriggerStay`).
  - `Shooting_Mechanics.cs` adds `Time.deltaTime` inside `OnTriggerEnter` (fires once, not continuously—though `Update()` also runs `Physics.OverlapSphere` to handle recharge).
  - `CreatureAi2.cs` calls `Invoke("B", .1f)` when no `B()` method exists, and parks the creature at a magic coordinate `(100, 100, 100)` during jumpscares.
  - `PortalSpawner.cs` shadows its class field `i` inside `UpdatePortals()` and doesn't bounds-check `p[i]` before `Destroy(p[i])`.
  - `EndGame.cs` freezes `Time.timeScale = 0f` without unlocking the cursor, and `PlayerDeath.cs` uses `WaitForSeconds(invincibilityDuration)` alongside `Time.timeScale = 0f` during the 2s hit panel.
  - `PlayerMovement.cs` does `wc.count++` on `"door"` triggers with no null check on `wc` (risky in scenes without a `WaveContoller`).
- **Destructive culling**: `Culling.cs` calls `DestroyObjectsOnTerrain()` whenever a terrain goes beyond `355f`, permanently wiping any child objects rather than just hiding them. `CullingTrees.cs` disables trees past `15f`, which will cause heavy pop-in if used in an open area.
- **Project hygiene & naming**: Dual render pipelines (URP + HDRP) bloat the project and packages. Typo-heavy names appear across files and code (`GameEntironment`, `Campas`, `MainPoral`, `EnemySpawnner`, `WaveContoller`, `CrystalBheaviour`, `Puzzel`, `isHieding`, `catchPayer`, and `FootSteps_AudioManagerdio.cs` vs class `FootSteps_AudioManager`). Zero automated tests exist for game scripts.

## 7. Status & Next Steps
**What's working**:
- Full 7-scene build order with Story Mode (tutorial → forest hub → 3 mini-realms → boss fight) and Survival Mode.
- Settings persistence to JSON (`Application.persistentDataPath + "/Wither Woods/settings.json"`) with a cheat code (`withergod`) to unlock Survival mode.
- Core horror systems: flashlight-aware stealth AI, weeping-angel sprite AI, thunder wayfinding, dynamic terrain obstacle carving, and multi-phase boss combat.

**Logical next moves**:
1. Fix the frame-rate and logic bugs in `TeleportPlayer.cs`, `PauseMenu.cs`, `PlayerInventory.cs`, `CreatureAi2.cs`, and `PortalSpawner.cs`.
2. Switch `Culling.cs` from `Destroy()` to `SetActive(false)` (or stop destroying gameplay children) so returning to distant terrain doesn't erase objects.
3. Make sure `EndGame.cs` and `PlayerDeath.cs` unlock the cursor and handle `Time.timeScale` cleanly on restarts/menu returns.
4. Remove `com.unity.render-pipelines.high-definition` and `Assets/HDRPDefaultResources/` if HDRP is unused, cutting project size and import time.
5. Clean up commented-out code blocks and consolidate the flat `Assets/Script/` folder into subfolders (`Player/`, `AI/`, `Portals/`, `UI/`, `World/`).

## Extra: Save System & Secret Cheat
- There's no mid-run checkpoint or slot save system. Persistence is a single JSON file at `Application.persistentDataPath + "/Wither Woods/settings.json"` (`SettingsData` in `PauseMenu.cs`).
- It stores 7 graphics/audio/input settings plus one boolean progression flag: `completed`. That flag unlocks the Survival mode panel (`locked.SetActive(false)`).
- Typing `withergod` anywhere during gameplay sets `completed = true` and writes it straight to disk—a handy dev shortcut left live in `PauseMenu.Update()`.

## Extra: Controls & Playtest Notes
- Input uses Unity's legacy Input Manager: `Horizontal`/`Vertical` (movement), `Mouse X`/`Mouse Y` (look), `Fire1` (shoot), `Interact` (pickup, hide, hold orbs/shields, enter doors), `F` (flashlight toggle), `Drop` (drop skull), `Cancel` (pause). `[Unverified from repo]` exact key bindings in `InputManager.asset` (e.g., whether `Interact` is `E` and `Drop` is `G`/`Q`).
- Watch out for `FlashLight.cs` + `PlayerMovement.cs` both holding separate `on`/`off` state references—hiding in a bush updates `fl.off = true; fl.on = false;` directly, so any future flashlight change should keep those synced.
