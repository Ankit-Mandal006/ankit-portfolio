
# PART TIME SANTA — Devlog Report

Built in **Unity 6000.1.9f1** under `Micro jam/` as a tight, jam-scoped 2D top-down arcade shooter. Here's how it's actually put together right now, what's wired up, and where the duct tape is showing.

---

## 1. The Game

- **Genre:** Top-down 2D arcade shooter / quick-match action game.
- **Core Loop:** You play as Santa moving around a bounded arena while waves of kids close in. Each kid spawns randomly as **Nice** or **Naughty**. You aim with the mouse, scroll-wheel toggle between **Gift** and **Coal** ammo, and shoot the matching projectile—right match gives **+4**, wrong match still hurts them but costs **-1**. Pick up ammo crates, speed-boost bells, and medkits to stay alive until all waves are cleared.
- **Platform:** Desktop PC (keyboard + mouse controls throughout; no touch/mobile hooks in code). `[Unverified from repo: target build platform in PlayerSettings]`
- **Current State:** **Playable jam prototype / WIP.** The main menu, wave survival loop, health/ammo/score HUD, win/loss screens, and instant Enter-to-restart are all in place, while a large pile of art and audio assets hints at bigger features (elves, snow piles, bosses, pachinko) that didn't make it into code.
- **Vibe:** Fast, festive, slightly chaotic arcade scoring—"match the kid to the ammo before you get mobbed."

---

## 2. Project Layout

Everything lives inside the nested Unity project folder `Micro jam/`:

```text
Micro jam/
├── Packages/manifest.json
├── ProjectSettings/
│   ├── ProjectVersion.txt         # Unity 6000.1.9f1
│   └── EditorBuildSettings.asset  # Scene order: MainMenu (0) -> SampleScene (1)
└── Assets/
    ├── Scenes/
    │   ├── MainMenu.unity
    │   └── SampleScene.unity
    ├── Scripts/
    │   ├── Bullet/                # AmmoSpawner, Bullet, BulletDestroy
    │   ├── Camera/                # CameraFollow
    │   ├── Enemy/                 # Enemy1, Enemy2, EnemyBullet, EnemyHealth, EnemyWaveSpawner
    │   ├── Player/                # Movement, Shooting, Ammo, Health, Score, Pickups, PowerUpSpawner, FollowBackPart, FeildOfView
    │   ├── UI/                    # MainMenu, Enter_to_Restart, FinalScoreDisplay
    │   └── DontDestroyScript.cs
    ├── Prefabs/                   # Ammo, Bell Power Up, Bullet, Enemy Bullet, Enemy1, Enemy2, MedKit, Square (1)
    ├── Animations/                # Camera shake, damage flash, kid animations, Play/Exit button controllers
    ├── Shaders/                   # Stencil Mask.shader, Stencil Object.shader
    ├── SFX/                       # 35 .mp3 clips (music + SFX)
    ├── Sprites/                   # Characters, houses, snow piles, elves, props, throwables, UI/numbers
    └── Settings/                  # URP assets (UniversalRP.asset, Renderer2D.asset, scene templates)
```

**Scene Flow:**
1. `MainMenu.unity` (index `0`) — `MainMenu` handles `PlayGame()` (loads index `1` and resets `Time.timeScale = 1f`), `Credits()` / `Back()` panel toggles, and `QuitGame()`.
2. `SampleScene.unity` (index `1`) — runs the entire game. Both winning (`EnemyWaveSpawner`) and losing (`PlayerHealth.Die()`) freeze `Time.timeScale = 0f` and reveal a screen overlay; `Enter_to_Restart` reloads the active scene on `Return` / `KeypadEnter`.

**Key Packages:** `com.unity.render-pipelines.universal` (`17.1.0`), `com.unity.inputsystem` (`1.14.0`), `com.unity.ugui` (`2.0.0`), and the standard Unity 2D suite (Animation, Aseprite, PSD Importer, SpriteShape, Tilemap).

---

## 3. Why This Approach

This is unmistakably built for **speed over abstraction**:
- **Direct `transform.position` movement** in `PlayerMovement`, `Enemy1`, and `Enemy2` avoids fighting 2D physics friction or bounce—great for snappy top-down feel during a jam.
- **Trigger-only collisions (`OnTriggerEnter2D`)** keep interactions predictable (bullet hits kid, kid hits player, player grabs pickup) without needing collision resolution layers.
- **Legacy `UnityEngine.Input`** was used everywhere despite the new Input System package being installed. It's faster to drop in `Input.GetKey` / `Input.GetMouseButtonDown` when you're racing a deadline.
- **`Time.timeScale = 0f` for end states** is a one-line freeze for both win and death screens, paired with a quick scene reload.
- **Single-scene gameplay** with `GameObject.Find` and a lightweight `PlayerHealth.Instance` singleton skips event buses and dependency wiring—fast to write in a jam, brittle once the project grows.
- **Custom Stencil Shaders (`Custom/Stencil Mask` & `Custom/Stencil Object`)** suggest an attempted masking/visibility effect (possibly paired with the empty `FeildOfView.cs`), though they're written as Built-in surface shaders (`#pragma surface surf Standard`) in a URP-enabled project.

---

## 4. How It Works

### Player, Movement & Sleigh Trail
- **`PlayerMovement.cs`**: Reads `WASD`, smoothly blends `moveDir` with `turnLerp`, moves via `transform.position`, rotates to face movement direction, and clamps inside `minBounds` / `maxBounds`. Right-click (`Mouse1`) triggers a brief dash (`dashSpeed = 15f` for `dashTime = 0.15f`).
- **`FollowBackPart.cs`**: Keeps a trailing object (looks like the reindeer/sleigh rear piece) following behind via a recorded list of past positions (`positions.Insert(0, transform.position)`). Enforces a `minGap` so it never clips straight into the leader.
- **`CameraFollow.cs`**: Standard `Vector3.SmoothDamp` follow in `LateUpdate()` with a default `(0, 0, -10)` offset.

### Shooting, Ammo & Scoring
- **`ShootProjectile.cs`**: Scroll wheel flips `currentBulletType` between `BulletType.Gift` and `BulletType.Coal` and updates a `TMP_Text` label. Holding Left Click (`Mouse0`) fires at `fireRate = 0.2f` if `PlayerAmmo.TryShoot()` succeeds, aiming toward `Camera.main.ScreenToWorldPoint(Input.mousePosition)`.
- **`Bullet.cs`**: Holds `BulletType` enum (`Gift`, `Coal`) and swaps the `SpriteRenderer` between `giftSprite` and `coalSprite`.
- **`BulletDestroy.cs`**: Simple lifetime cleanup (`Destroy(gameObject, lifeTime)`, default `2f`).
- **`PlayerAmmo.cs`**: Tracks `currentAmmo` / `maxAmmo` (default `100`, starts at `0` in code unless overridden in Inspector) and updates `"Ammo : X"`.
- **`AmmoSpawner.cs`**: Spawns `initialSpawnCount` (default `10`) ammo pickups once in `Start()` inside `minPos`/`maxPos`.
- **`PlayerScore.cs`**: Tracks `score` and updates `"Score:X"`.

### Enemies & Wave Progression
- **`EnemyWaveSpawner.cs`**: Inspector-configured array of `Wave`s, each containing `EnemyEntry[]` (`enemyPrefab`, `count`) and a `spawnDelay`. Spawns sequentially from random `spawnPoints`. Once all entries in a wave are spawned **and** `FindGameObjectsWithTag("Enemy").Length == 0`, it advances to the next wave. Clearing the last wave enables `WiningScreen` and sets `Time.timeScale = 0f`.
- **`Enemy1.cs`** (chaser) & **`Enemy2.cs`** (chaser + shooter):
  - On `Start()`, flip a coin (`Random.value < 0.5f`) to become `KidType.Nice` or `KidType.Naughty`. Naughty kids get darkened (`new Color(0.05f, 0.15f, 0.05f, 1f)`) and have their `particle` object enabled.
  - Both move straight toward the player and rotate to face them (`+90` degree offset).
  - `Enemy2` also fires `enemyBulletPrefab` every `shootInterval = 2f` at `bulletSpeed = 8f`.
  - On `Bullet` hit, both run the same scoring check:

| Kid Type | Bullet Type | Score Delta | Damage Taken |
| :--- | :--- | :---: | :---: |
| `Nice` | `Gift` | **+4** | `1` |
| `Naughty` | `Coal` | **+4** | `1` |
| `Nice` | `Coal` | **-1** | `1` |
| `Naughty` | `Gift` | **-1** | `1` |

- **`EnemyHealth.cs`**: Minimal HP counter (default `1`), destroys the GameObject at `<= 0`.
- **`EnemyBullet.cs`**: Travels until hitting `"Player"` (calls `PlayerHealth.TakeDamage(damage)`) or expiring after `lifeTime = 5f`. Wall collision check is commented out.

### Pickups, Power-Ups & Health
- **`PowerUpSpawner.cs`**: Uses `InvokeRepeating` every `spawnTime = 3f` to spawn `powerUpPrefab` (bell power-up) within `minPos`/`maxPos`, capped by `maxPowerUps = 50` via tag count.
- **`AmmoPickup.cs`**, **`Medkit.cs`**, **`SpeedPowerUp.cs`**: On `"Player"` trigger, play an audio source found by name, apply the effect (`AddAmmo`, `RestoreFullHealth`, or `StartSpeedBoost`), and destroy the pickup.
- **`PlayerHealth.cs`**: Singleton (`Instance`). Default `maxHealth = 5`. Updates a fill-type `Image` health bar, triggers `animFlash` (`"Damage"`) and `animShake` (`"Shake"`), plays hit audio, and on `<= 0` activates `deathScreen` and freezes time.
- **`DontDestroyScript.cs`**: One-liner `DontDestroyOnLoad(this.gameObject)`—likely keeping background music or a manager alive across reloads. `[Unverified from repo: which GameObject uses it]`

---

## 5. Art, Audio & UI

- **Visual Style:** 2D sprite-based holiday aesthetic with animated kids (`Kid1.anim`, `Kid2.anim`), Santa normal/speedy sprites, reindeer pieces, snow piles (normal & glistening), houses, trees, and festive props (cookies, eggnog, milk, gingerbread man, bells). A few sprites still carry `Gemini_Generated_Image_*` and screenshot filenames from rapid jam iteration.
- **Shaders:** Only two custom shaders—`Stencil Mask.shader` (writes stencil `Ref 1`, `ColorMask 0`, `ZWrite off`, `Queue=Geometry-100`) and `Stencil Object.shader` (renders where stencil `Comp equal` `1`).
- **Animations / Juice:** Camera shake (`camerashake.anim`), damage flash overlay (`DamageFlash.anim`), kid open/close animators, and Play/Exit button controllers.
- **Audio Hooks:** Scripts trigger sounds by looking up named GameObjects (`"AmmoSound"`, `"Heal"`, `"PickupPowerUp"`, `"EnemyHit"`) or a direct Inspector `AudioSource` (`PlayerHealth`). Meanwhile, `Assets/SFX/` contains **35 `.mp3` files**—including `christmas-spirit-301961.mp3` (BGM) plus unused SFX for bosses, elves, snowpiles, cookies, eggnog, milk, freeze, XP bar, and pachinko.
- **UI Flow:**
  - `MainMenu.unity`: Play, Credits/Back, Quit buttons (`MainMenu.cs`).
  - `SampleScene.unity`: Health bar fill `Image`, Ammo `TMP_Text`, Bullet Type `TMP_Text`, Score `TMP_Text`, Death/Win overlays with `FinalScoreDisplay.cs`, and `Enter_to_Restart.cs`.
  - There are also sprite digits (`Sprites/Numbers/0.png`–`9.png`) and custom health bar sprites (`HB_inner.png`, `HB_outer-removebg-preview.png`).

---

## 6. Rough Edges & Risks

- **Ignored parameter & `CancelInvoke()` bug (`PlayerMovement.cs`):** `StartSpeedBoost(float amount, float duration)` ignores `amount` completely (`SpeedPowerUp` defaults to `50f`) and hardcodes `moveSpeed = 12f`, resetting to `6f` later. Calling bare `CancelInvoke()` would also cancel any other invokes added to that component later.
- **Per-frame `List.Insert(0, ...)` & duplicated code (`FollowBackPart.cs`):** Inserting at index `0` of a `List<Vector3>` up to 3000 elements shifts the whole array every frame. The entire movement/rotation/`minGap` block is also copy-pasted in both `Start()` and `Update()`, and `followDistance / recordStep` assumes entries are spaced by `recordStep` even though they're actually added once per frame (frame-rate dependent).
- **Brittle string lookups (`GameObject.Find`):** Pickups and enemies rely on exact hierarchy names (`"AmmoSound"`, `"Santa"`, `"Heal"`, `"PickupPowerUp"`, `"PlayerController"`, `"EnemyHit"`, `"Player"`). Renaming any of those in the scene silently breaks interactions with a `NullReferenceException`.
- **Repeated `FindGameObjectsWithTag` scans:** `EnemyWaveSpawner.Update()` polls `"Enemy"` every frame once a wave finishes spawning; `PowerUpSpawner` polls `"PowerUp"` every spawn tick. Fine at jam scale, easy to replace with counters.
- **Duplicated enemy logic:** `Enemy1.cs` and `Enemy2.cs` share almost identical kid-type setup, movement, rotation, and bullet-scoring code.
- **Built-in shaders in a URP project:** `Stencil Mask.shader` and `Stencil Object.shader` use `#pragma surface surf Standard`, which is incompatible with URP rendering. `[Unverified from repo: whether URP is actively assigned in GraphicsSettings]`
- **Ammo spawn edge case:** `AmmoSpawner` only spawns once in `Start()`, and checks `Time.time >= protectDuration`—on the first run that's always `false`, whereas after restarting the scene `Time.time` hasn't reset, so distance checks suddenly turn on.
- **No null guards on feedback refs:** `PlayerHealth.TakeDamage` calls `audioSource.Play()` and `SetTrigger` on `animFlash`/`animShake` directly.
- **Minor polish bugs / typos:**
  - `FinalScoreDisplay.cs` updates text every `Update()` and reads `"Final Socre : "`.
  - `Enemy2.ShootAtPlayer()` sets `bullet.bulletType = BulletType.Coal` on enemy bullets even though `EnemyBullet.cs` ignores `BulletType`.
  - `FeildOfView.cs` is an empty stub (with typoed name).
  - `WiningScreen` field typo in `EnemyWaveSpawner.cs`.

---

## 7. Status & Next Steps

**Working:**
- Menu → Gameplay → Win/Loss → Enter-to-Restart flow.
- WASD movement, mouse aiming, Gift/Coal scroll toggle, right-click dash, smooth camera follow.
- Wave spawning with two enemy types (chaser & shooter) and Nice/Naughty scoring rules.
- Health bar, damage flash/shake feedback, ammo/medkit/speed-bell pickups.

**Stubbed / Missing:**
- `FeildOfView.cs` is empty.
- No continuous ammo respawn (only initial burst in `AmmoSpawner`).
- Wall collision in `EnemyBullet.cs` is commented out.
- Dozens of created SFX/sprite assets aren't hooked up in code.

**Most Logical Next Steps:**
1. Fix the quick bugs first: `"Final Socre : "`, `PlayerMovement.StartSpeedBoost` using `amount` + `CancelInvoke(nameof(ResetSpeed))`, and `FinalScoreDisplay` updating only when shown.
2. Replace `GameObject.Find(...)` lookups with cached/serialized references or a small `AudioManager`.
3. Extract shared kid-type + bullet-scoring logic into a base class or component used by both `Enemy1` and `Enemy2`.
4. Decide whether to switch `Stencil Mask`/`Stencil Object` to URP-compatible shaders (or remove them if unused) and clean up `FeildOfView.cs`.
5. Make `AmmoSpawner` respawn ammo over time (or drop from defeated kids) so players can't soft-lock at 0 ammo mid-wave.

---

## Controls

| Action | Binding (`UnityEngine.Input`) | Script |
| :--- | :--- | :--- |
| Move | `W`, `A`, `S`, `D` | `PlayerMovement.cs` |
| Aim | Mouse position | `ShootProjectile.cs` |
| Shoot | Left Mouse Button (hold) | `ShootProjectile.cs` |
| Switch Gift / Coal | Mouse Scroll Wheel | `ShootProjectile.cs` |
| Dash | Right Mouse Button (tap) | `PlayerMovement.cs` |
| Restart (on game over/win) | `Enter` / `Numpad Enter` | `Enter_to_Restart.cs` |

---

## Unused Assets / Bigger Jam Scope

One cool thing visible in `Assets/` is how much bigger the original jam vision was compared to what got wired up in C#:
- **6 Elf sprites** (`blue elf freeze time`, `frozen elf`, `green elf healing`, `rainbow elf`, `red elf turret`, `yellow elf speed`) with matching SFX (`Elf Death`, `Elf Powerup Use`, `Elf Resurrect`, `Elf Turret`).
- **Snow piles** (`normal` & `glistening` variants) plus `Snow Cracking`, `Snowpile Hit/Reveal/Uncover/Glint` SFX.
- **Extra consumables & mechanics** (`cookie`, `eggnog`, `milk`, `snowball`, `launcher open/closed`, `Boss Entry`, `Pachinko Use/Deactivate`, `XP Bar Completion`).

None of those appear in any C# script—classic jam scope triage to get a playable Gift-vs-Coal wave loop across the finish line.

---

