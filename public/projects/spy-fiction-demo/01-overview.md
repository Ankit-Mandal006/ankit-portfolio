
# Developer Log (Devlog) Report — *Spy-Fiction (ACT 1)*


## 1. What This Game Is

| Field | Details |
| :--- | :--- |
| **Title / Developer** | *Spy-Fiction (ACT 1)* — **AM Games** (`bundleVersion: 0.1.2`) |
| **Engine / Pipeline** | **Unity 6 (`6000.2.7f2`)**, **URP 17.2.0** (`PC_RPAsset` & `Mobile_RPAsset`), Linear color space (`m_ActiveColorSpace: 1`) |
| **Genre** | Top-down / isometric 3D stealth-action & infiltration game |
| **Player Fantasy** | Play as **Agent 67** infiltrating high-security sci-fi facilities—avoiding dynamic guard vision cones, sweeping security cameras, and moving laser grids, silencing guards and camera power panels with a short-range taser/pistol, recovering classified documents, and escorting rescued scientists to extraction. |
| **Core Loop** | 1. **Infiltrate** room-by-room under Boss radio briefing (`BossDialogue` / `DialogueTyper`).<br>2. **Evade or neutralize** patrolling guards (`EnemyBehaviour`, `EnemyFOV`), security cameras (`SecurityCamera`), and moving lasers (`LaserPathMovement`).<br>3. **Manage stealth**: crouch to shrink footstep noise (`Crouched` + `PlayerNoiseEmitter`), watch off-screen alerts (`OffscreenAlertManager`), and avoid leaving bodies in patrol sightlines (`DeadBodyMarker`).<br>4. **Complete objectives**: collect secret documents (`Document` / `DocumentManager`), rescue & escort scientists (`NPCFollowerAI`), unlock keycode doors (`KeyInventory` / `PasswordDoor`), and escape before any mission timer runs out (`MissionTimerTrigger`).<br>5. **Extract** via `ExitDoor` → `GameCanvas.Win()` → next scene. |
| **Target Platform(s)** | Desktop (PC/Mac/Web defaults: `1024x768`, Web `960x600`, mouse/keyboard cursor aiming). `Mobile_RPAsset.asset` and `AndroidBundleVersionCode: 1` are present from URP template defaults, but gameplay scripts use desktop mouse/keyboard APIs (`Input.GetKeyDown`, `Input.mousePosition`, `Input.GetMouseButton`) — **mobile support is `[Unverified from repo]`** (likely unimplemented). |
| **Development State** | **Active WIP / Playable Alpha** (`v0.1.2`). 14 levels exist (`Level 1.unity`–`Level 14.unity`), with recent git history focused on Levels 8–14 layout/enemy placement and enemy AI updates. However, Build Settings only include a subset of scenes and several systems contain placeholder/debug code. |

### Key Systems at a Glance
* **Stealth AI & Vision**: 7-state FSM (`EnemyBehaviour`), dynamic raycasted ground FOV meshes (`EnemyFOV`), viewport/distance FOV culling (`EnemyFOVOptimizerManager`), dead-body spotting & claiming (`DeadBodyMarker`), and reaction-delayed instant-kill enemy shooting (`EnemyShooter`).
* **Player Movement & Combat**: Built atop Unity's `StarterAssets.ThirdPersonController`, extended with crouch speed toggle (`Crouched`), aim-walk rotation toward cursor (`Player_MoveWhileAim`), short-range taser/pistol with cone aim assist & world dot sightline (`PlayerShooting`), ragdoll death (`PlayerDeath`), and velocity/stance-based noise emission (`PlayerNoiseEmitter`).
* **Security & Hazards**: Sweeping/tracking cameras that alert nearby guards (`SecurityCamera`), shootable power boxes (`SecurityCameraPowerSource`), waypoint-moving lethal lasers (`LaserPathMovement`, `LaserTrigger`), keycode-locked doors (`KeyInventory`, `KeyItem`, `PasswordDoor`), and timed extraction/escape sequences (`MissionTimerTrigger`).
* **Objectives & Escort AI**: Hybrid mission modes (`DocumentRecovery`, `ScientistRescue`, `Both`) in `DocumentManager`, extraction gating in `ExitDoor`, and boid-smoothed follower AI (`NPCFollowerAI`).
* **Rendering & UX**: Wall-occlusion cutout shader (`WallCutOut.shadergraph` + `CutoutObject.cs`), eye-safe hologram grid shader (`HologramURP.shader`), minimap (`MinimapCameraFollow` + Krita-authored map textures), world-space `?`/`!` detection gauges (`DetectionIndicator`), and off-screen alert pointers (`OffscreenAlertManager`).
* **Editor & Procedural Tooling**: Spec-driven level blockout generator (`Assets/Editor/LevelGenerator/`) supporting Realtime CSG or graybox cubes, a procedural maze generator (`MazeGeneratorWindow.cs`), and a minimap marker generator (`MinimapMarkerGenerator.cs`).

---

## 2. Project Structure & Architecture

### Top-Level Layout (`Assets/`)
| Directory | Purpose |
| :--- | :--- |
| `Assets/Scripts/` | **45 custom runtime scripts** covering AI, player combat/stealth, security, hazards, saves, minimap, and crowd/NPC prototypes. |
| `Assets/Editor/` | Custom Unity Editor windows & spec-driven **Level Blockout Generator** (`LevelGenerator/` with `Level13` spec `.asset` & `.json`). |
| `Assets/Scenes/` | 21 `.unity` scenes (`Main Menu(Reimagined)`, `Intro_ACT 1`, `Outro_ACT 1`, `Intro_Tutorial`, `Tutorial`, `Trial Scene`, `SampleScene`, `Level 1`–`Level 14`), **plus 32 additional scripts nested inside** `Dialogue/`, `LevelDesign/SecretDoc/`, `Levels/`, `Menu/`, and `Music/`. |
| `Assets/Shaders/` | Custom URP shaders (`HologramURP.shader`, `WallCutOut.shadergraph`) and cutout materials. |
| `Assets/Prefabs/` | Enemy, ragdoll, camera, laser, scientist, HUD, minimap, and modular wall prefabs. |
| `Assets/MiniMap/` | Hand-painted minimap source files (`.kra`), PNGs, and materials for Levels 1–5 & Tutorial, plus `Trial Scene.renderTexture`. |
| `Assets/Video/` | Tutorial/lore MP4s (`WASD`, `JUMP`, `AIM & SHOOT`, `LORE`) mapped to `RenderTexture`s in `Assets/Tutorial/`. |
| `Assets/Settings/` | URP assets (`PC_RPAsset`, `Mobile_RPAsset`, `PC_Renderer`, `Mobile_Renderer`) and Volume profiles. |
| `Assets/3d models/`, `Assets/MyAssets/` | Blender/FBX/OBJ assets, including AI-generated models (`Meshy_AI_*`, `tripo_convert_*`) and `CyberSoldier`. |
| `Assets/Plugins/` | **RealtimeCSG** (in-editor CSG level geometry plugin). |
| `Assets/_Recovery/` | 20 Unity crash/recovery scene snapshots (`0.unity`–`0 (19).unity`). |

### Entry Points & Scene Flow
Configured in `ProjectSettings/EditorBuildSettings.asset` (12 enabled scenes):
1. `Main Menu(Reimagined).unity` (`MainMenu.cs` toggles menu/level-select/loading canvases; `LevelSlider.cs` / `LevelButton.cs` drive selection).
2. `Intro_ACT 1.unity` → `Level 5.unity` → `Outro_ACT 1.unity` (note the **non-sequential build order**).
3. `Level 1.unity`, `Level 2.unity`, `Level 3.unity`, `Intro_Tutorial.unity`, `Level 4.unity`, `SampleScene.unity`, `Trial Scene.unity`, `Tutorial.unity`.
* **Missing from Build Settings:** `Level 6.unity` through `Level 14.unity` exist on disk and are actively edited in git, **but are not registered in `EditorBuildSettings.asset`**.
* **In-Level Lifecycle:** `SaveCurrentLevel.Awake()` writes the current scene name → `BossDialogue.Start()` waits `0.2s` then opens `DialogueTyper` (pausing via `Time.timeScale = 0`) → optional `TutorialManager` sequence → active stealth loop → `ExitDoor` validates `DocumentManager` win conditions → `GameCanvas.Win()` loads `nextSceneName` after a 3s realtime delay.

### Data & Config Boundaries
* **Runtime Save**: `SaveManager` (static JSON serializer to `Application.persistentDataPath/save.json`) + `SaveData` (`sceneName`, `documentsCollected`, `playTime`, `saveVersion`).
* **Editor Level Specs**: `LevelSpecAsset` (`ScriptableObject`) & `LevelSpecData` (JSON round-trip via `JsonUtility`) decouple room layout, guard counts, cameras, doorways, and `mechanicTags` from generated scene hierarchies.
* **Scene-Wired References**: Almost all gameplay tuning (layer masks, waypoints, UI panels, SFX objects, next/menu scene names) is configured via serialized Inspector fields rather than ScriptableObject config tables.

### Third-Party Packages, Asset Packs & MCP Tooling
* **UPM Packages (`Packages/manifest.json`)**: `com.coplaydev.unity-mcp` (**Unity MCP integration** from GitHub `#main`), `com.unity.render-pipelines.universal` (`17.2.0`), `com.unity.cinemachine` (`2.10.4`), `com.unity.inputsystem` (`1.14.2`), `com.unity.ai.navigation` (`2.0.9`), `com.unity.animation.rigging` (`1.3.1`), `com.unity.shadergraph` (`17.2.0`), `com.unity.visualeffectgraph` (`17.2.0`), `com.unity.timeline` (`1.8.9`), `com.unity.postprocessing` (`3.5.4`), `com.unity.recorder` (`5.1.5`), `com.unity.burst`, `com.unity.collections`, `com.unity.visualscripting`.
* **Embedded Asset Store / Plugins (`Assets/`)**: **RealtimeCSG** (`Assets/Plugins/RealtimeCSG`), **StarterAssets** (`ThirdPersonController`), **Invector-3rdPersonController**, **JMO Assets** (Cartoon FX / KinoBloom / Toony Colors Pro referenced in `.csproj`), **Kevin Iglesias** animations, **Lana Studio**, **BountyHunter_RIO**, **VolumetricLines**, **TextMesh Pro**, and **_Barking_Dog** 3D Free Modular Kit.

---

## 3. Why These Methods Were Chosen (Inferred Rationale & Trade-offs)

* **Dynamic Raycasted Mesh FOV (`EnemyFOV`) + Optimizer (`EnemyFOVOptimizerManager`)**: Gives instant, tactile stealth feedback (ground cones clip crisply against walls and turn yellow→red via `MaterialPropertyBlock` without spawning extra materials). Because 50 rays per guard every `LateUpdate()` is expensive across large levels, the team added `EnemyFOVOptimizerManager` to toggle off-screen FOV GameObjects every `0.5s` outside a `20m` safe radius.
* **Decoupled Noise Broadcast (`PlayerNoiseEmitter` → `EnemyBehaviour.ReceiveNoise`)**: Using `Physics.OverlapSphere` on `enemyLayer` with a normalized `loudness` scalar lets movement stances (crouch `0.15` vs. sprint `1.0`), landings (`0.9`), and `SecurityCamera` alarms (`1.0` over `20m`) share one hearing pipeline.
* **StarterAssets + Additive Component Extensions**: Reusing `ThirdPersonController` avoids rewriting ground checks/character physics while allowing small single-purpose scripts (`Crouched`, `Player_MoveWhileAim`, `PlayerNoiseEmitter`) to layer spy mechanics on top. *Trade-off:* direct mutation of `MoveSpeed` / `SprintSpeed` across multiple scripts creates subtle state conflicts.
* **Manual NavMesh Rotation + Hysteresis + Exponential Smoothing (`NPCFollowerAI`)**: Explicit comments explain why `agent.updateRotation = false`, hysteresis bands, and `1 - Mathf.Exp(-positionSmoothSpeed * dt)` were chosen—to eliminate NavMesh repath jitter and frame-rate-dependent lerp drift during escort missions.
* **Screen-Space Wall Cutout (`CutoutObject` + `WallCutOut.shadergraph`)**: Essential for top-down/isometric stealth games where tall walls occlude Agent 67; using `MaterialPropertyBlock` avoids duplicating wall materials.
* **Distance-Faded Grid Hologram (`HologramURP.shader`)**: Named `Custom/HologramURP_EyeSafe`, it uses `fwidth()` screen-space derivatives for anti-aliased grid lines and camera-distance fading (`_FadeStart`/`_FadeEnd`) specifically to prevent moiré shimmer and eye strain on large sci-fi panels.
* **RealtimeCSG + Spec-Driven `LevelBlockoutGenerator`**: Rapidly iterates indoor stealth rooms with exact doorway cutouts, pre-wired cameras, power panels, and guard waypoints from JSON/`ScriptableObject` specs—fitting an AI-assisted (`unity-mcp`) solo/small-team workflow.
* **Hybrid Input (`activeInputHandler: 2`)**: Keeps `StarterAssets`'s Input System working while letting custom scripts use fast legacy `Input.GetKeyDown` / `Input.mousePosition` calls.

---

## 4. How the Methods Work

### 4.1 Enemy AI State Machine & Detection (`Assets/Scripts/EnemyBehaviour.cs`, `EnemyFOV.cs`, `EnemyShooter.cs`, `Deadbodymarker.cs`)
1. **Vision (`EnemyBehaviour.UpdateVision`)**: Each `Update()`, checks distance (`viewDistance`), half-angle (`viewAngle * 0.5f`), and `Physics.Raycast` against `obstacleMask`. Increments `_detectTimer` when visible (resets `_loseTimer`) or vice versa, and pushes alert color state to `EnemyFOV.SetAlert(sees)`.
2. **Dead Body Detection (`UpdateBodyDetection`)**: Only runs in `Patrolling` or `Waiting`. Scans static `DeadBodyMarker.All`, raycasts from eye height to `body.position + 0.3f`, and transitions to `Investigating` only if `body.TryClaim()` succeeds (preventing multiple guards from piling onto the same corpse).
3. **7-State FSM (`RunState`)**:
   * `Patrolling` → moves between `waypoints`, transitions to `Waiting` on arrival, or reacts to vision, bodies, or queued noise.
   * `Waiting` → pauses for `waitTimeAtWaypoint` oscillating yaw with `Mathf.Sin(_lookTimer * lookSpeed)` (`LookAround()`).
   * `Suspicious` → stops and tracks player/`_lastKnownPos`; escalates to `Chasing` at `_detectTimer >= detectTime` (`0.6s`) or returns to `Patrolling` at `_loseTimer >= loseTime` (`0.8s`).
   * `Investigating` → navigates to `_lastKnownPos`; transitions to `Searching` on arrival or `Chasing` on sight.
   * `Searching` → wider sine scan (`1.4x` multiplier) for `investigateTime` (`4s`), then navigates to nearest waypoint.
   * `Chasing` → stops at `attackRange` (`8m`) facing player; drops to `Investigating` if LOS breaks.
4. **Enemy Shooting (`EnemyShooter.cs`)**: Independently polls `enemyAI.CanSeeTarget` and distance. After `reactionDelay` (`0.4s`), plays muzzle/bullet particles, spot audio, triggers `Shoot` animation, and calls `PlayerDeath.Die()` directly.
5. **Detection & Off-Screen UI (`DetectionIndicator.cs`, `OffscreenAlertManager.cs`)**: Maps AI states to world-space `?` (yellow, `Suspicious`), `!` (orange, `Investigating`/`Searching`), or `!` (red, `Chasing`). Off-screen alerted enemies spawn radial viewport edge indicators anchored at `0.42` radius from screen center.

### 4.2 Player Aiming, Taser Combat & Stealth Noise (`Assets/Scripts/PlayerShooting.cs`, `Player_MoveWhileAim.cs`, `PlayerNoiseEmitter.cs`, `Crouched.cs`)
1. **Aiming**: Holding RMB (`Input.GetMouseButton(1)`) sets `tpc.AimMode = true`, overrides `tpc.SprintSpeed = aimMoveSpeed`, disables jumping/sprinting, activates `AimCircle`, and rotates the player toward a virtual horizontal `Plane` raycast from `Input.mousePosition`.
2. **Aim Assist (`PlayerShooting.GetAssistedDirection`)**: Runs `Physics.OverlapSphere` on `enemyLayer` within `taserRange` (`3m`), filters by `assistAngle` (`12°`) and perpendicular distance `assistRadius` (`1.2m`), picks the lowest `angle + perpendicular * 0.5f` score, and `Vector3.Slerp`s toward it by `assistStrength` (`0.6`).
3. **Trajectory Dots (`UpdateAimDots`)**: Pre-instantiates `dotCount` (`10`) prefabs, raycasts `obstacleLayer` to clamp max distance, scales dots down over distance (`1.0` → `0.6`), and flips color yellow→red when `isAimLocked`.
4. **Firing (`Shoot`)**: LMB fires a single `Physics.Raycast` up to `taserRange`:
   * Hits `Enemy` → calls `Enemy.Die()`, which spawns a ragdoll prefab, copies bone poses, enables physics, and destroys the live enemy.
   * Hits `SecurityCameraPowerSource` → calls `OnObjectHit()` to shut down linked cameras.
5. **Noise (`PlayerNoiseEmitter.cs`)**: Steps every `stepInterval` (`0.35s`) when grounded and moving (`velocity.magnitude >= 0.1f`), plus jump takeoff (`0.5`) and landing (`0.9`). Computes loudness from state priority: `crouch` (`0.15`) → `aimWalk` (`0.25`) → `sprint` (`1.0`) → `run` (`0.7`) → `walk` (`0.35`), then notifies enemies within `maxNoiseRadius * loudness`.

### 4.3 Security Cameras, Lasers & Keycode Doors (`SecurityCamera.cs`, `SecurityCameraPowerSource.cs`, `LaserPathMovement.cs`, `PasswordDoor.cs`)
* **`SecurityCamera`**: Stores `_trueBaseYaw` on `Awake()`, sweeps `±sweepAngle`, tracks the player clamped to the patrol arc when seen, waits `detectionDelay` (`0.6s`), turns FOV alert red, and calls `ReceiveNoise(_player.position, alertLoudness)` on all enemies inside `alertRadius` (`20m`).
* **`LaserPathMovement`**: Picks a **random starting segment and progress** on `Start()` so multiple lasers desync automatically, then loops between waypoints with optional dwell time. `LaserTrigger` kills the player immediately on `OnTriggerEnter`.
* **`KeyInventory` + `PasswordDoor`**: Keys store `{name, code}` pairs in a scene singleton (`KeyInventory.instance`). Entering a door trigger pauses the game (`Time.timeScale = 0`), unlocks the cursor, displays collected keycodes, and validates `TMP_InputField.text == correctPassword` before opening `door1`/`door2`.

### 4.4 Objectives, Escort AI & Extraction (`DocumentManager.cs`, `ExitDoor.cs`, `NPCFollowerAI.cs`)
* **`DocumentManager`**: Singleton supporting `DocumentRecovery`, `ScientistRescue`, and `Both`. Collecting a `Document` (`E` key) pauses the game, displays the corresponding lore panel in `documentPanels`, and triggers `BossDialogue.OnDocumentCollected()` upon close.
* **`NPCFollowerAI`**: Static until spoken to (`E` key) → watches `DialogueTyper` finish → marks `_hasBeenSaved = true` & `isFollowing = true`. Player can toggle stay/follow with `F`. Computes boid separation/alignment via `NPCManager.Instance` (throttled `0.08–0.18s`), applies velocity lead prediction clamped to `maxLeadDistance`, and smooths target position exponentially before issuing `NavMesh.SamplePosition` + `SetDestination`.
* **`ExitDoor`**: On trigger enter/exit, checks `DocumentManager.AllDocumentsCollected()`, `AllScientistsFreed()`, and verifies the required number of scientist colliders are physically inside the extraction zone before calling `GameCanvas.Win()`.

### 4.5 Procedural Level Blockout Pipeline (`Assets/Editor/LevelGenerator/LevelBlockoutGenerator.cs`)
* Reads `LevelSpecAsset` (or imported JSON) defining rooms, sizes, doorway openings, guard counts, cameras, control panels, objectives, and `mechanicTags`.
* Builds either **RealtimeCSG** brushes or graybox cubes, spawns ordered patrol waypoints (`WP 0`, `WP 1`, ...), wires `SecurityCameraPowerSource` panels to their room's cameras, and runs pluggable `IRoomMechanicHandler` implementations (`cover_pillars`, `security_door`, `lasers`, `moving_platforms`, `lockdown`, `maze_hook`).

### 4.6 Save Pipeline (`SaveManager.cs`, `SaveData.cs`, `SaveCurrentLevel.cs`)
* `SaveCurrentLevel.Awake()` runs on scene load and writes `{"sceneName": "<activeScene>", "documentsCollected": 0, "playTime": 0, "saveVersion": 1}` to `Application.persistentDataPath/save.json` via `JsonUtility.ToJson`.

---

## 5. Art, Audio & UX Pipeline

* **Visual Direction & Shaders**: Dark sci-fi stealth facility aesthetic pairing modular kits (`_Barking_Dog`, custom walls/pods) and stylized/AI-generated character models (`CyberSoldier`, `Meshy_AI_*`, `tripo_convert_*`, `scientist.blend`) with glowing cyan/red holographic surfaces (`HologramURP.shader` with HDR grid glow and distance fade) and translucent floor vision cones (`EnemyFOV`).
* **Lighting & URP Settings**: Both `PC_RPAsset` (`renderScale: 1.0`, `2048` main shadowmap, HDR on, MSAA off `1`) and `Mobile_RPAsset` (`renderScale: 0.8`, `1024` shadowmap, HDR on, MSAA off `1`) use `50m` shadow distance and per-pixel additional lights (`m_AdditionalLightsRenderingMode: 1`). Fake dynamic grounding is supplemented by raycasted `BlobShadow.cs`. Post-processing Volume profiles live under `Assets/Settings/` and per-scene subfolders.
* **UI / HUD Flow**:
  * **Main Menu**: `MainMenu.cs` switches canvases; `Assets/Scenes/Menu/` adds comic title effects, parallax city layers, laser button hover animations, video loading (`VideoLoadingPlayer.cs`), and domino loading effects.
  * **In-Game HUD**: Objective text with shadow (`DocumentManager`), taser cooldown radial fill (`PlayerShooting.img`), top-down minimap (`MinimapCameraFollow` + hand-drawn `.kra`/`.png` maps for Levels 1–5 + Tutorial), floating `?`/`!` indicators (`DetectionIndicator`), off-screen edge arrows (`OffscreenAlertManager`), keycode modal (`PasswordDoor`), boss typewriter dialogue (`DialogueTyper`), and MP4 tutorial overlays (`TutorialManager`).
* **Audio Pipeline**:
  * **Music & SFX Assets**: Footstep packs (`Footsteps - Essentials/Footsteps_Wood`), mission win/fail stings (`Assets/Scenes/Music/missionStatus/`), chiptune/background tracks (`Eric Skiff`, `RoccoW`), UI hover/click (`selectSound.wav`), and explosion SFX (`Assets/Audio/dragon-studio-explosion-fx-425453.mp3`).
  * **Spatial Footsteps (`EnemyFootsteps.cs`)**: Disables Unity rolloff (`maxDistance = 1000f`) and computes manual linear volume falloff inside `maxHearDistance` (`12m`).
  * **UI & Paused Audio**: `UIButtonSFX.cs` uses `PlayOneShot` on pointer hover/click. `PlayerShooting.PlayReloadSound()` and `BossDialogue.StartTypingSFX()` set `ignoreListenerPause = true` so SFX survive paused dialogue/states.

---

## 6. Known Risks, Tech Debt & Edge Cases

| Severity | File / Area | Finding |
| :--- | :--- | :--- |
| **High** | `ProjectSettings/EditorBuildSettings.asset` | **Missing Levels 6–14**: `Level 6.unity`–`Level 14.unity` are absent from Build Settings. Transitions into them will fail in standalone builds. Build scene order is also scrambled (`Level 5` before `Level 1`). |
| **High** | `Assets/Scripts/SaveCurentLevel.cs`, `SaveManager.cs` | **Save Data Overwrite & No Error Handling**: `SaveCurrentLevel.Awake()` instantiates a blank `SaveData()` every scene load, wiping `documentsCollected` and `playTime`. `SaveManager` has no `try/catch` for corrupt JSON or I/O failures, and filename has typo `SaveCurentLevel.cs`. |
| **High** | `Assets/Scripts/CutoutObject.cs` | **Per-Frame Console Spam & GC Allocation**: Unconditionally calls `Debug.Log($"CutoutPos: ...")` every `Update()`, allocates `new List<Renderer>(cutoutValues.Keys)` every frame, and uses allocating `Physics.RaycastAll`. |
| **High** | `Assets/Scripts/EnemyShooter.cs` | **Prefab Audio Bug & Instant-Kill Hitscan**: Calls `shootSoundPrefab.GetComponent<AudioSource>().Play()` directly on the assigned prefab/object (instead of instantiating or using a local source), leaves `DestroyAfterSound` unused, and deals instant death without projectile/dodge or LOS check at fire time. |
| **Medium** | `Assets/Scripts/PlayerShooting.cs`, `PasswordDoor.cs`, `DocumentManager.cs`, `TutorialManager.cs` | **Cursor Lock War**: `PlayerShooting.Update()` forces `Cursor.lockState = CursorLockMode.None; Cursor.visible = true;` every single frame, fighting `PasswordDoor`, `DocumentManager`, `DialogueTyper`, and `TutorialManager`, which all set `CursorLockMode.Locked` on resume. |
| **Medium** | `Assets/Scripts/PlayerShooting.cs` | **Material Instancing, Magic String & Typo**: Mutates `dotRenderers[i].material.color` (creates material clones per dot), uses `anim.SetBool("IsReloding", true)` (misspelled) with `Invoke("StopReloding", 0.9f)`, and mixes `cooldown = 0.6f` with `0.9f` reload animation clear. |
| **Medium** | `Assets/Scripts/SecurityCameraPowerSource.cs` | **Ambiguous Renderer Disable**: `camScript.GetComponentInChildren<MeshRenderer>()` only disables the *first* child `MeshRenderer`—it may hide the FOV cone while leaving the camera housing active (or vice versa). |
| **Medium** | `Assets/Scripts/Enemy.cs` | **$O(N^2)$ Ragdoll Pose Copy**: `CopyPose()` loops over `GetComponentsInChildren<Transform>()` and calls `FindChildByName()` which itself calls `GetComponentsInChildren<Transform>()` on every bone. |
| **Medium** | `Assets/Scripts/EnemyBehaviour.cs` | **Unused Field & Gizmo Bug**: `_index` is never written at runtime yet `DrawWaypoints()` checks `i == _index` instead of `_wpIndex`. Also `UpdateVision()` runs every frame even when FOV mesh is culled. |
| **Medium** | `Assets/Scripts/Crouched.cs`, `Player_MoveWhileAim.cs` | **Competing Speed Overrides**: `Crouched.Update()` writes `thirdPersonController.MoveSpeed = 2f` every frame when uncrouched, and `Player_MoveWhileAim` mutates `tpc.SprintSpeed`. Neither checks whether another system (pause/dialogue/cutscene) is overriding speed. |
| **Medium** | `Assets/Scenes/Music/scripts/EnemyFootsteps.cs` | **Dead Limiter & Per-Step Logging**: `IsClosestEnemies()` and `ReleaseSlot()` are never called (`activeFootsteps` / `maxSimultaneousFootsteps` are unused), and `Debug.Log` fires on every footstep. |
| **Medium** | `Assets/Scripts/OffscreenAlertManager.cs` | **Deprecated API**: Uses `FindObjectsOfType<DetectionIndicator>(true)` (deprecated in Unity 6) instead of `FindObjectsByType`, and caches enemies only once in `Start()`. |
| **Low** | `Assets/Scripts/DocumentManager.cs` | **Unconditional Per-Frame UI String Building**: For `ScientistRescue`/`Both` modes, `Update()` calls `UpdateUI()` every frame, allocating new concatenated strings and setting TMP text continuously even when counts haven't changed. |
| **Low** | `Assets/Scripts/DetectionIndicator.cs` | **Hard Coupling**: Requires `EnemyShooter` on every enemy (`enabled = false` if missing), preventing melee-only enemies (`Enemy_Melee.prefab`) from showing `?`/`!` indicators unless a dummy `EnemyShooter` is attached. |
| **Low** | `Assets/Scripts/` & `Assets/Scenes/` | **Scattered Script Organization & Recovery Bloat**: 32 gameplay/UI/audio scripts live inside `Assets/Scenes/` instead of `Assets/Scripts/`. `Assets/_Recovery/` contains 20 recovery scene files, and `Assets/Scenes/Levels/Level_1..7` duplicate early level scenes alongside `Assets/Scenes/Level 1..14`. |
| **Low** | `Assets/Scripts/NPCFollowerAI.cs` & `SmartCrowdManager.cs` | **Input Collision on `F`**: Both `NPCFollowerAI` and `SmartCrowdManager` bind `Input.GetKeyDown(KeyCode.F)` independently. Also `KeyInventory` has no `DontDestroyOnLoad` guard or duplicate-singleton cleanup. |

---

## 7. Current Milestones & Next Steps

### Apparent Status
| Area | Status | Notes |
| :--- | :--- | :--- |
| Core Stealth Loop (Vision, Hearing, Patrol/Investigate/Chase, Bodies) | **Functional / Complete** | Polished FSM with gizmos, body claiming, and FOV optimization. |
| Player Aiming, Taser, Crouch, Noise | **Functional / Needs Cleanup** | Works with StarterAssets; needs cursor-lock ownership cleanup and Input System migration. |
| Security Cameras, Power Panels, Lasers, Keycode Doors | **Functional** | Core logic complete; `SecurityCameraPowerSource` renderer disabling needs tightening. |
| Documents, Boss Dialogue, Escort Scientists, Extraction | **Functional** | `DocumentManager`, `BossDialogue`, `DialogueTyper`, `NPCFollowerAI`, and `ExitDoor` are wired together. |
| Procedural Level Generator (Levels 13+ workflow) | **Built & Active** | `LevelBlockoutGenerator` + `Level13` spec asset/JSON exist; other level specs `[Unverified from repo]`. |
| Levels 1–5 + Tutorial + Main Menu | **Playable (in Build Settings)** | Includes hand-drawn minimaps (`Assets/MiniMap/`). |
| Levels 6–14 | **WIP (excluded from Build Settings)** | Recent commits focus on Levels 8–14 layout and enemy placement. No `.png` minimaps for Levels 6–14 in `Assets/MiniMap/`. |
| Save/Load & Progression Tracking | **Stubbed / Partial** | Only `sceneName` is written on load; `documentsCollected` / `playTime` are never updated or loaded by the menu (`[Unverified from repo]` if menu reads `SaveManager`). |
| Automated Tests | **None Observed** | `com.unity.test-framework` is installed, but no custom EditMode/PlayMode test files were found. |
| Crowd Prototypes (`SmartCrowdManager`, `VirtualLeaderCrowd`) | **Experimental / Superseded?** | Likely prototypes preceding `NPCFollowerAI` (`[Unverified from repo]` if still referenced in scenes). |

### Concrete Next Actions
1. **Fix Build Settings & Scene Order**: Add `Level 6`–`Level 14` to `EditorBuildSettings.asset`, verify every scene's `nextSceneName`/`menuSceneName` in `GameCanvas`, and remove test scenes (`SampleScene`, `Trial Scene`) from release builds.
2. **Centralize Cursor & Pause State**: Create a lightweight `GameState`/`CursorManager` so `PlayerShooting`, `PasswordDoor`, `DocumentManager`, `DialogueTyper`, and `TutorialManager` don't fight over `Cursor.lockState` and `Time.timeScale`.
3. **Strip Per-Frame `Debug.Log` & Allocations**: Remove/gate `Debug.Log` calls in `CutoutObject`, `EnemyFootsteps`, `EnemyShooter`, and `PlayerShooting`; replace `new List<Renderer>(cutoutValues.Keys)` with a reusable buffer and `RaycastNonAlloc`.
4. **Fix `SecurityCameraPowerSource` & `Enemy.CopyPose`**: Disable all `MeshRenderer`s (or explicit references) on shutdown; cache target transforms in a `Dictionary<string, Transform>` during `Enemy.CopyPose()`.
5. **Unify Script Layout & Prune Dead Assets**: Decide whether `Assets/Scenes/Levels/Level_1..7`, `Assets/_Recovery/`, `SmartCrowdManager.cs`, and `VirtualLeaderCrowd.cs` can be archived or removed.
6. **Complete Save Schema**: Have `SaveCurrentLevel` load existing `SaveData` before updating `sceneName`, and wire `documentsCollected`, unlocked levels, and `playTime` with `try/catch` protection.

---

## Recommended Additional Topics

### 1. Build & Release Checklist
* **Scene registration gap**: 9 playable levels (`Level 6`–`14`) are missing from `EditorBuildSettings.asset`.
* **Default resolution & branding**: `defaultScreenWidth: 1024`, `defaultScreenHeight: 768` (4:3) should be updated to 16:9 (e.g., `1920x1080` or native fullscreen) for modern PC builds.
* **Legacy/Editor packages**: Verify `com.coplaydev.unity-mcp`, `com.unity.recorder`, and `Assets/_Recovery/` are excluded from player builds and repo release tags.

### 2. Input Mapping & Accessibility Audit
* `activeInputHandler: 2` (Both) allows `StarterAssets` to use the new Input System while custom scripts hardcode `KeyCode.C`, `KeyCode.E`, `KeyCode.F`, `KeyCode.Return`, `KeyCode.Escape`, and raw mouse buttons.
* **Recommendation**: Move all custom bindings into `Assets/InputSystem_Actions.inputactions` to support rebinding, gamepad play, and potential mobile touch UI. Also add a colorblind-friendly shape/pattern option alongside yellow/orange/red alerts (`DetectionIndicator`, `EnemyFOV`).

### 3. Shader & Frame-Budget Audit
* `EnemyFOV` executes `50` raycasts + full mesh buffer upload every `LateUpdate()` per visible/near guard; `CutoutObject` adds `RaycastAll` + dictionary iteration every frame.
* `PC_RPAsset` and `Mobile_RPAsset` both have HDR enabled (`1`) and `m_MSAA: 1` (disabled). Notice `HologramURP.shader` renders transparent (`Queue=Transparent`, `Cull Off`, `ZWrite Off`), which increases overdraw on stacked sci-fi panels.
* **Recommendation**: Throttle `EnemyFOV.DrawFOV()` to a fixed rate (e.g., 20–30 Hz) or only rebuild when the guard moves/rotates, and use `Physics.RaycastNonAlloc` everywhere.

### 4. AI / Detection Consistency Audit
* `EnemyBehaviour` checks vision from `eyeHeight` (`1.5f`) to `player.position + eyeHeight` (`1.5f`), meaning crouching visually lowers Agent 67 **without** lowering the enemy's target raycast height — crouching reduces noise (`0.15`), not visual profile.
* `DetectionIndicator` hard-requires `EnemyShooter`, and `EnemyShooter` triggers `Die()` immediately on `reactionDelay` expiration (no damage/health buffer, no mid-burst LOS check).
* **Recommendation**: Decouple `DetectionIndicator` from `EnemyShooter` (expose an alert/charge value from `EnemyBehaviour` or an interface) and dynamically lower the target raycast height when `Crouched.crouched == true`.

### 5. Save / Telemetry Schema Recommendation
* Current `SaveData` holds `sceneName`, `documentsCollected`, `playTime`, and `saveVersion` (`1`), but has no per-level completion flags, unlocked level index, audio volume preferences, or detection/ghost stats.
* **Recommendation**: Add `unlockedLevelIndex`, `Dictionary`/list of `LevelStats` (best time, undetected bonus, docs found), and `settings` (`masterVolume`, `sfxVolume`, `sensitivity`). For playtest telemetry (local JSON or editor log), track per-room detection events, death causes (`laser` vs. `guard` vs. `timer`), and average time-to-extract.

---

## Evidence / Files Inspected
* **Project & Pipeline Config**: `Packages/manifest.json`, `ProjectSettings/ProjectVersion.txt`, `ProjectSettings/EditorBuildSettings.asset`, `ProjectSettings/ProjectSettings.asset`, `Assets/Settings/PC_RPAsset.asset`, `Assets/Settings/Mobile_RPAsset.asset`.
* **Core Scripts (`Assets/Scripts/`)**: `EnemyBehaviour.cs`, `Enemy.cs`, `EnemyFOV.cs`, `EnemyFOVOptimizerManager.cs`, `EnemyShooter.cs`, `DetectionIndicator.cs`, `PlayerShooting.cs`, `PlayerDeath.cs`, `PlayerNoiseEmitter.cs`, `Crouched.cs`, `Player_MoveWhileAim.cs`, `CutoutObject.cs`, `SaveData.cs`, `SaveManager.cs`, `SaveCurentLevel.cs`, `SecurityCamera.cs`, `SecurityCameraPowerSource.cs`, `Deadbodymarker.cs`, `LaserPathMovement.cs`, `LaserTrigger.cs`, `KeyInventory.cs`, `KeyItem.cs`, `PasswordDoor.cs`, `MissionTimerTrigger.cs`, `OffscreenAlertManager.cs`, `NPCFollowerAI.cs`, `SmartCrowdManager.cs`, `VirtualLeaderCrowd.cs`, `BossDialogue.cs`, `TutorialManager.cs`, `BlobShadow.cs`, `MinimapCameraFollow.cs`.
* **Scene-Nested Scripts (`Assets/Scenes/`)**: `LevelDesign/SecretDoc/scripts/Doc/Document.cs`, `DocumentManager.cs`, `ExitDoor.cs`, `GameCanva/GameCanvas.cs`, `Dialogue/scripts/DialogueTyper.cs`, `Menu/assets/scripts/MainMenu.cs`, `Music/scripts/EnemyFootsteps.cs`, `UIButtonSFX.cs`.
* **Shaders**: `Assets/Shaders/HologramURP.shader` (and listing of `WallCutOut.shadergraph` and cutout materials).
* **Editor Tooling**: `Assets/Editor/LevelGenerator/LevelSpecAsset.cs`, `LevelBlockoutGenerator.cs`, `LevelBlockoutGeneratorWindow.cs`, `Specs/Level13_SecurityArchitectRescue.json`, `Assets/Editor/MazeGeneratorWindow.cs`, `Assets/Editor/MinimapMarkerGenerator.cs`.
* **Repository Metadata**: Directory listings across `Assets/` (including `Plugins/`, `Prefabs/`, `Audio/`, `MiniMap/`, `MyAssets/`, `3d models/`, `Video/`, `Tutorial/`, `_Recovery/`) and read-only `git log -n 15 --oneline`.