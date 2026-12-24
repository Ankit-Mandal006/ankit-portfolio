# Merry Catcher — Devlog Report

## The Game
**Merry Catcher** is a 3D holiday-themed arcade catcher built in **Unity 2022.3.62f1** with **Photon PUN 2** multiplayer. Two players share a snowy arena side-by-side (`x` clamped between `-5.1` and `-3.1`), dodging falling bombs while catching presents tossed out by Santa as he crosses overhead. One bomb hit slows time (`Time.timeScale = 0.5f`), ends the round after a beat, and brings up the win/loss screen comparing both players' catch counts.

- **Genre:** 3D arcade catcher / 1v1 score race
- **Core loop:** Join a room → wait for a second player → catch presents (`+1` each) and jump over/dodge bombs → someone hits a bomb → compare scores
- **Target platforms:** Desktop (`1920x1080` default) and Android (touch controls via `SimpleInput` + `Android: 1` scripting defines)
- **Current state:** Playable prototype / WIP — core multiplayer loop is wired up, while a single-player scene, traps/buffs, and some polish pieces are still half-built or commented out
- **Identity note:** `ProjectSettings/ProjectSettings.asset` still carries the default tutorial metadata (`productName: Prototype2`, `companyName: DefaultCompany`, `bundleVersion: 0.1`), and the repo has a single `Initial commit`.

## Project Layout
All custom game code lives flat inside `Assets/` rather than inside a dedicated `Scripts/` subfolder (30 custom `.cs` files total). Scenes, prefabs, and third-party packages sit alongside them:

- `Assets/Scenes/` — Game scenes:
  - **In Build Settings** (`ProjectSettings/EditorBuildSettings.asset`): `Home.unity`, `Lobby.unity`, `WinterGifts.unity`, `Loading.unity`
  - **Not in Build Settings:** `SinglePlayer.unity` (present on disk, slightly larger than `WinterGifts.unity`, `[Unverified from repo]` whether it's still active or abandoned)
- `Assets/Resources/` — Network-instantiated prefabs for Photon (`_BOY_1.prefab`, `Santa1.prefab`, `Santa2.prefab`, `Present.prefab`, `BOMB.prefab`, `Loading.prefab`, `EmptyObjectPrefab.prefab`, `ScoreScreen.prefab`, `Cube (1).prefab`)
- `Assets/Audio/` — Holiday music loops and SFX (`bell-98033.mp3`, `boom-2b-cinematic-237004.mp3`, `button-202966.mp3`, `christmas-dreams-jingle-bells-268299.mp3`, `ho-ho-ho-merry-christmas-santa-claus-181123-[AudioTrimmer.com].mp3`, `winter-day-christmas-holidays-270802.mp3`, plus a leftover `.crdownload` file)
- `Assets/Photon/` — Photon PUN 2, Realtime, and Chat SDKs
- `Assets/Plugins/SimpleInput/` — Mobile virtual joystick / touch input plugin
- **Asset packs & models:** `Low Poly Christmas Pack Free/`, `Low Poly Fire/`, `Chalet/`, `Gifts/`, `Santa/`, `Snowman/`, `TerrainSnow02_C/`, `Barrel (1)/`, `Rock/`, `Rock (1)/`, `Rock (2)/`, plus loose `.glb`/`.obj`/`.zip` files directly in `Assets/`
- `Assets/Counter/` — Leftover Unity Learn `CountingPrototype` folder (there's also a `CountingPrototype.zip` in `Assets/`)
- **Main Unity packages** (`Packages/manifest.json`): `com.unity.render-pipelines.universal` `14.0.12`, `com.unity.shadergraph` `14.0.12`, `com.unity.postprocessing` `3.4.0`, `com.unity.textmeshpro` `3.0.7`, `com.unity.probuilder` `5.2.4`, `com.unity.timeline` `1.7.7`, `com.unity.visualscripting` `1.9.4`

**Scene flow:**

| Scene | Role | Driven By |
| :--- | :--- | :--- |
| `Home.unity` | Entry menu, Help popup, Play/Exit | `ButtonsControll.cs` (`Play1()` loads `Lobby` after `1.5f` delay with transition anim) |
| `Lobby.unity` | Connect to Photon, create/join named room | `ConectToServer.cs`, `CreateAndJoinRooms.cs` |
| `WinterGifts.unity` | Main 1v1 gameplay arena | `Loading.cs`, `PlayerSpawn.cs`, `SantaBehaiviourController.cs`, `DecideWinner.cs` |
| `Loading.unity` | Included in Build Settings | `[Unverified from repo]` how it's transitioned to — `Loading.cs` toggles a UI overlay inside the room |

## Why This Approach
- **Built-in Render Pipeline with Post-Processing Stack v2:** `ProjectSettings/GraphicsSettings.asset` leaves `m_CustomRenderPipeline` empty (`{fileID: 0}`), so the game actually runs on the Built-in pipeline with `com.unity.postprocessing` (`UNITY_POST_PROCESSING_STACK_V2` define is set). Even `Assets/OUTLINE.shadergraph` targets `BuiltInTarget` / `BuiltInUnlitSubTarget`. URP (`com.unity.render-pipelines.universal`) is installed in `manifest.json` but isn't active—likely pulled in when setting up Shader Graph.
- **Photon PUN 2 for fast prototyping:** Putting every spawnable prefab in `Assets/Resources/` and calling `PhotonNetwork.Instantiate(...)` with room-based matchmaking gets a 1v1 game running with minimal boilerplate—no dedicated server needed.
- **Fixed 16:9 letterboxing (`Adjust.cs`):** Instead of refactoring world bounds or camera FOV for every phone aspect ratio, `Adjust.cs` recalculates `camera.rect` to lock the viewport to `16:9` (pillarbox or letterbox). That keeps the narrow `[-5.1, -3.1]` play lane framed the same way everywhere.
- **Simple JSON persistence:** `PersonalBestManager` (`Assets/HighScoreManager.cs`) writes a tiny `{ "personalBest": N }` file to `Application.persistentDataPath/personalBest.json` via `JsonUtility` rather than setting up a backend leaderboard or `PlayerPrefs`.

## How It Works
Here's how a match actually plays out from lobby to game over:

1. **Connect & Matchmaking**
   - `ConectToServer.cs` calls `PhotonNetwork.ConnectUsingSettings()` in `Start()`, then `PhotonNetwork.JoinLobby()` once connected to Master.
   - `CreateAndJoinRooms.cs` reads two `TMP_InputField` values and calls `PhotonNetwork.CreateRoom` or `PhotonNetwork.JoinRoom`. On `OnJoinedRoom()`, it loads `"WinterGifts"` via `PhotonNetwork.LoadLevel("WinterGifts")`.
2. **Waiting for Two Players**
   - `Loading.cs` hides the loading overlay (`L.SetActive(false)`) and instantiates `EmptyObjectPrefab` once `PhotonNetwork.CurrentRoom.PlayerCount >= 2`.
   - `AudioController.cs` waits for the same `PlayerCount >= 2` threshold before calling `a.Play()` on the gameplay audio source.
   - `PlayerSpawn.cs` spawns the local player prefab at a random `x` in `[-5.1f, -3.1f]`, fixed `y = -0.67f`, `z = -9.14f`.
3. **Spawning Santa, Presents & Bombs**
   - `SantaBehaiviourController.cs` runs on the **Master Client**. Every `3f` seconds (when `PlayerCount >= 2 && canSpawn`), it picks one of two Santa prefabs and spawn points (`rand % 2`) and spawns it over the network. It also hooks `OnMasterClientSwitched` so spawning hands off if the host leaves.
   - `SantaBehaiviour.cs` slides Santa along local `Vector3.forward` at `1` unit/sec and destroys itself after `3f` seconds.
   - `PresentSpanner.cs` sits on spawner objects and recursively invokes `Spawn()` at random intervals between `min` and `max`, calling `PhotonNetwork.Instantiate(gift.name, ...)`.
   - `PresentBehaiviour.cs` pops each present upward (`Vector3.up * 3f` impulse) and self-destructs after `3f` seconds (or early when `DestroyAll.destroy` flips to `true`).
   - `bomb1Behaiviour` (in `Assets/BombBehaiviour.cs`) ignores collisions with the `Santa` layer, pops up (`Vector3.up * 2f` impulse), and on any collision swaps the mesh (`Blast.SetActive(false)`) for VFX (`BlastVFX.SetActive(true)`), spawns a one-shot audio prefab, and destroys itself after `0.2f` seconds.
4. **Difficulty Scaling**
   - `DificultyController.cs` watches `pc.count` every frame and tightens two bomb `PresentSpanner` intervals across 4 tiers:
     - `<= 10`: `2f–3f` (tier 1)
     - `<= 20`: `1f–2f` (tier 2)
     - `<= 30`: `0.5f–1.5f` (tier 3)
     - `> 30`: `0f–1.5f` (tier 4)
5. **Player Movement, Catching & Scoring**
   - On `Start()`, `PlayerControl.cs` finds the scene's `"GetObject"` tag (`GetObjects.cs`) to grab references to `ScoreMenu`, `ftext`, `score`, and `Win_Loose`—a practical workaround since network-spawned prefabs can't hold direct Inspector links to scene UI.
   - If `view.IsMine`, it spawns a local `Glow` prefab parented to the player so you can tell which character is yours.
   - Triggering an `"Untagged"` collider increments `count`, updates HUD text (`"x" + count`), destroys the caught object via `PhotonNetwork.Destroy`, fires `photonView.RPC("SyncScore", RpcTarget.AllBuffered, count)`, and spawns a `+1` popup prefab (`Assets/+1.prefab`).
   - `DecideWinner.cs` continuously scans `GameObject.FindGameObjectsWithTag("Player")` every `Update()`, copies `count` from both `PlayerControl` instances into `numbers[0..1]`, and writes both scores to HUD and end-screen TMP labels.
6. **Game Over**
   - Colliding with `"Bomb"` sets `isdead = true`, fires an RPC to set `DestroyAll.destroy = true` (see bug note below), slows time to `0.5f`, and invokes `EndGame()` after `1f` second.
   - `EndGame()` broadcasts the `Score` RPC (`RpcTarget.AllBuffered`), which activates `Score_Menu`, stops Santa spawning (`sbc.canSpawn = false`), and prints `"You Won"` or `"You Loose"`.
7. **Snow Footprints / Crater Decals**
   - `SnowHoleGenerator.cs` checks when an object dips to `y <= -0.69f`, raycasts straight down, and spawns a `Hole` prefab aligned to `hitInfo.normal` with random Y rotation.
   - `HoleBehaiviour.cs` fades the material alpha from original to `0` over `2.0f` seconds and destroys the decal.

## Art, Audio & UI
- **Visual style:** Low-poly stylized winter diorama combining free/imported assets (`Low Poly Christmas Pack Free`, `Low Poly Fire`, `Snowman.glb`, `Pine Trees.glb`, `Fantasy Stable.glb`, `Barrel.glb`, `PUSHILIN_house.obj`, `TerrainSnow02_C`).
- **Custom shader:** `Assets/OUTLINE.shadergraph` is a Built-in unlit Shader Graph that multiplies vertex `Normal` by a `Scale` property to offset `Position` and outputs a flat `Color`—a classic inverted-hull / extrusion outline effect (`Assets/Outline.mat`).
- **VFX & animation:** Custom clips live at the root of `Assets/` (`Ideal.anim`, `Running.anim`, `Death.anim`, `AfterDeath.anim`, `Lighting.anim`, `+1.anim`, `loading.anim`, `loading_in.anim`, `loading_out.anim`) plus animator controllers for UI buttons and the loading screen (`LOADING_SCREEN.controller`).
- **Audio hooks:** `AudioMainupulator.cs` handles UI button clicks, bell chimes, and Santa's "Ho Ho Ho" voice clip—ducking the background music (`CristmasHoliday.volume = 0.5f`) for `1f` second when Santa speaks. `AudioController.cs` gates the match music until both players are in the room.
- **UI flow:** `ButtonsControll.cs` wires `Play`, `Play1`, `Pause`, `Retry`, `Home`, `Home1`, `help`, `cross`, and `Exit` buttons, triggering `load_out` on the transition animator while `Transition.cs` fires `load_in` on scene start.

## Rough Edges & Risks
Real bugs and sharp corners spotted while reading the code:

- **Broken RPC name casing (`PlayerControl.cs` & `PlayerControl1.cs`):** Bomb collision calls `photonView.RPC("DEST_ALL", RpcTarget.AllBuffered)`, but the actual `[PunRPC]` method is `DEST_All()` (and `PhotonServerSettings.asset`'s `RpcList` registers `DEST_All`). That RPC will fail silently or error at runtime, so the other client's `DestroyAll.destroy` flag won't flip from that call.
- **Stray semicolon in `Trap1.cs` (line 24):** `if(other.gameObject.CompareTag("Player"));` ends the `if` immediately, so the block below runs for *every* colliding object—not just players. It also calls `GetComponent<PlayerControl>()` and `GetComponent<PlayerAndroidControl>()` without null checks.
- **No ownership check on `Score` RPC result (`PlayerControl.cs` line 166):** Both players see `"You Won"` / `"You Loose"` evaluated from `script.numbers[0] > script.numbers[1]`, where `numbers` order comes from `GameObject.FindGameObjectsWithTag("Player")`—not guaranteed to put the local player at index `0`. One player can easily see the wrong win/loss banner.
- **RPC spam on cleanup (`PresentBehaiviour.cs` & `BombBehaiviour.cs`):** Inside `Update()`, when `script.destroy` is `true`, every active present and bomb calls `photonView.RPC("destroy", RpcTarget.AllBuffered)` *every frame* until destroyed. With `AllBuffered`, those buffered RPCs also pile up for late joiners.
- **Duplicated scripts:** `PlayerControl1.cs` is an exact duplicate of `PlayerControl.cs` (220 lines), and `PlayerAndroidControl1.cs` is an exact duplicate of `PlayerAndroidControl.cs` (79 lines). Easy to fix a bug in one and forget the other.
- **`SnowHoleGenerator.cs` spawns every frame:** When `position.y <= -0.69f`, it instantiates a new `Hole` decal on every `Update()` tick with no cooldown or distance check—which can blow up draw calls and allocations quickly (especially on Android).
- **Per-frame lookups & string parsing:**
  - `DecideWinner.cs` runs `FindGameObjectsWithTag("Player")` and `GetComponent<PlayerControl>()` every `Update()` and allocates new arrays every frame.
  - `SocreCollector.cs` calls `int.Parse(Text.text.Substring(1, Text.text.Length - 1))` every `Update()`, which throws if the text is ever empty or formatted differently (e.g. `"x 0"` with a space).
  - `Adjust.cs` recalculates `camera.rect` every `Update()` even when the screen size hasn't changed.
- **Stale `Time.timeScale` & bomb-hit flow:** `PlayerControl.cs` sets `Time.timeScale = 0.5f` on bomb collision and uses `Invoke("EndGame", 1f)` (scaled time, so it actually takes 2 real seconds). If `Pause()` (`timeScale = 0f`) isn't avoided or players leave via another path, time scale can stay halved.
- **Hardcoded magic numbers & catch-all tags:** Player lane bounds (`-5.1` / `-3.1`), scale (`±0.013f`), glow offset (`(-1, 5, 0)`), and snow height (`-0.69f`) are hardcoded in code. Catching gifts checks `CompareTag("Untagged")`, so any stray untagged trigger in the arena could award points.
- **Committed Photon AppId & repo clutter:** `PhotonServerSettings.asset` includes the live `AppIdRealtime` string (standard in Photon tutorials, but worth keeping in mind if the repo is public). There are also loose `.zip` archives, `.png~` backup files, and a `.crdownload` audio file inside `Assets/`.

## Status & Next Steps
**Working today:**
- Photon connection, lobby join, and room create/join flow (`ConectToServer.cs`, `CreateAndJoinRooms.cs`)
- 2-player gated match start (`Loading.cs`, `AudioController.cs`)
- Master-client Santa spawning with host-migration fallback (`SantaBehaiviourController.cs`)
- Present catching, `+1` feedback, score syncing, and 4-tier bomb difficulty ramp
- Bomb blast VFX/SFX and local JSON personal-best tracking
- Desktop + Android input scripts and 16:9 camera letterboxing

**Still rough or stubbed:**
- Trap/buff power-up system (`Glue`, `Trap` RPCs and `Fire1` trigger are commented out in `PlayerControl.cs`; `Trap1.cs` isn't wired up safely)
- `SinglePlayer.unity` isn't in Build Settings (`[Unverified from repo]` how far along it is)
- `PersonalBestUI.cs` / `SocreCollector.cs` save logic needs cleaner wiring (no scene-load guarantee that `PersonalBestManager` runs before UI reads)
- Repo still has tutorial naming (`Prototype2`) and unused/sample folders (`Counter/`, `CountingPrototype.zip`, URP package)

**Most logical next moves:**
1. Fix the `"DEST_ALL"` → `"DEST_All"` RPC typo, the `Trap1.cs` stray semicolon, and the `Win_Loose` local-player comparison bug.
2. Stop calling `RpcTarget.AllBuffered` inside `Update()` on presents/bombs (fire once on the owner or Master Client, or just use `PhotonNetwork.Destroy`).
3. Gate `SnowHoleGenerator.cs` with a cooldown or movement threshold, and cache component/array references in `DecideWinner.cs`.
4. Delete the duplicate `*1.cs` scripts once you confirm neither scene references them, and consolidate desktop + mobile input behind one controller.
5. Rename `Prototype2` in Project Settings, move custom scripts into `Assets/Scripts/`, and clear out the `.crdownload`, `.png~`, and leftover `.zip` files.

## Multiplayer Sync
- **Authority:** Master Client spawns Santa (`SantaBehaiviourController.cs`), while `PresentSpanner.cs` has no `PhotonNetwork.IsMasterClient` guard—if it lives on a scene object rather than the Master-owned Santa prefab, *both* clients will spawn duplicate presents/bombs. (`[Unverified from repo]` which exact prefab hosts `PresentSpanner`.)
- **Region:** `PhotonServerSettings.asset` has `DevRegion: asia` and `RunInBackground: 1`.
- **RPC list:** `Score`, `SyncScore`, `DEST_All`, `destroy`, `Glue`, `Trap` are registered alongside Photon demo RPCs (`DestroySpaceship`, `RespawnSpaceship`, etc.).

## Controls
- **Desktop (`PlayerControl.cs`):** `Horizontal` axis to move left/right (clamped to `[-5.1, -3.1]`), `Jump` button for vertical impulse (`jumpForce = 50f`). Flips character facing via `transform.localScale.x = ±0.013f`.
- **Android (`PlayerAndroidControl.cs`):** Single touch (`Input.touchCount <= 1`) drives `SimpleInput.GetAxis("Horizontal")`. Two or more touches (`Input.touchCount >= 2`) trigger jump. Note that `PlayerAndroidControl.cs` doesn't have the gift-catching `OnTriggerEnter` or `EndGame` logic from `PlayerControl.cs`—it looks intended to sit on the same prefab or was left half-migrated.

## Save System
- **Class:** `PersonalBestManager` in `Assets/HighScoreManager.cs`
- **Format:** Plain JSON (`JsonUtility.ToJson(bestData, true)`) written to `Application.persistentDataPath/personalBest.json`
- **Stored data:** Single integer `personalBest` (defaults to `0`).
- **Update path:** `SocreCollector.cs` parses the score TMP text every frame and calls `PersonalBestManager.UpdateScore(...)`, which writes to disk whenever a new high score is reached. `PersonalBestUI.cs` polls `PersonalBestManager.PersonalBest` every frame to display `"x <score>"`.