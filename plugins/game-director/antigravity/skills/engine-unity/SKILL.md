---
name: engine-unity
description: "Unity C# game engineering guardrails - .meta GUID safety, YAML scene/prefab boundaries, ScriptableObject tuning, zero-GC loops and batchmode/MCP verification. Load only when repository markers indicate a Unity project."
---

# Unity

Protect Unity's GUID and serialization graph above all else, keep core gameplay logic testable outside scenes, and verify with real compiles/tests (Article 1, Article 3, Article 4, Article 5, Article 6).

## Serialization, `.meta` & YAML safety (strict)

- **Never break `.meta` GUIDs (Article 4, Article 5):** Never create, rename, move or delete files under `Assets/` or `Packages/` without keeping their companion `.meta` files intact (moving an asset requires moving its `.meta` alongside it; let Unity or an Editor script generate new `.meta` files rather than fabricating GUIDs).
- **Never corrupt serialized references:** When renaming any `[SerializeField]` or public serialized field on a `MonoBehaviour` or `ScriptableObject`, add `[FormerlySerializedAs("oldName")]` (from `UnityEngine.Serialization`) so existing scenes and prefabs keep their Inspector values.
- **Scene & prefab boundary:** Do not hand-edit complex `.unity` scenes or `.prefab` YAML `fileID`/GUID hierarchies unless making a trivial, verified scalar value change. Prefer a small C# Editor script (`Assets/Editor/...`) or a connected **Unity MCP** server to create/wire GameObjects, components and ScriptableObject assets safely.
- **Skip cache directories:** Never search or edit `Library/`, `Temp/`, `Obj/`, `Logs/`, `UserSettings/` or `MemoryCaptures/` (`repomap.mjs` excludes these automatically).

## C# architecture & hot-loop hygiene

- **Data-driven tuning:** Put weapon/movement/level tuning knobs in `ScriptableObject` assets (Article 3) rather than scattered Inspector overrides on dozens of prefab instances.
- **Assembly Definitions (`.asmdef`) & pure C# core:** Keep deterministic combat/economy/state logic in plain C# classes decoupled from `MonoBehaviour` so EditMode tests run fast without booting scenes (Article 6, Article 7).
- **Zero-GC per-frame loops (Article 5):** Cache `GetComponent` / `Camera.main` references in `Awake`/`Start`; use `NonAlloc` physics queries (`Physics.OverlapSphereNonAlloc`, `RaycastNonAlloc`), `TryGetComponent`, `StringBuilder` / pre-formatted UI updates, and avoid LINQ, `foreach` boxing or `new` collections inside `Update`/`FixedUpdate`.
- **Lifecycle cleanup:** Unsubscribe every C# event/InputAction callback in `OnDisable`/`OnDestroy` and dispose `NativeArray` / `RenderTexture` allocations deterministically (Article 4).

## Environments-as-Code first

- **Seeded C# procedural geometry (`Mesh.MeshDataArray`):** Author 80–90% of worlds in deterministic C# code rather than external environment packs—analytical multi-biome heightfields with erosion + edge-stitched 360-deg backdrop rings and chunk LOD skirts, spline-graded trails + automatic bridges/causeways, `tube`+`blob`+crown-`card` foliage, plane-sliced triplanar rocks, and per-material combined `Kit` structures (world-scale UVs, spatial colliders, analytic `groundAt` walkable decks). Render the UI minimap `Texture2D` directly from the same `GetHeight`/`Splat`/`Biome` math for 100% map-to-world parity (Article 1, Article 3).
- **Shared global bus & instanced scatter (`Graphics.RenderMeshInstanced` + `Shader.SetGlobal*`):** Pack height, splat, biome, and terrain-light channels into `RGHalf`/`RGBA32` textures (`NativeArray` / `Texture2D`) and bind terrain, toroidal GPU grass, trees, rocks, water, sky, and landmarks to one live `Shader.SetGlobal*` world/weather/biome bus (`_WorldTime`, `_Wind`, `_Wetness`, `_Night`, sun/ambient), scattering foliage/props via `Graphics.RenderMeshInstanced` with zero per-frame GC allocations (Article 5).
- **Procedural sky/IBL, texel-snapped shadows, depth water & camera-wrapped weather:** Interpolate procedural sky keyframes with throttled `ReflectionProbe` IBL updates, snap directional shadow frustums to light-space texel increments (`round(pos / texel) * texel`), build sparse heightfield-depth water (`depth = -height`) with throttled oblique planar reflections, and wrap rain/snow/embers/petals/fireflies in zero-GC `mod(p - cam, BOX)` GPU particle/mesh volumes.
- **Hero-only external FBX/GLB boundary:** Reserve external FBX/GLB imports (e.g., Tripo Studio / Blender) **strictly for organic rigged hero characters, creatures, mounts, and rare focal sculptures**—never generic trees, grass, rocks, or repetitive environment prop packs.

## Verification & proof loop (Article 6)

- Check available tooling before running commands:
  - **Unity CLI (when installed):** Run `Unity -batchmode -nographics -projectPath . -runTests -testPlatform EditMode -testResults <tmp-xml>` (and `PlayMode` for physics/scene tests), failing on compile errors or missing-script warnings.
  - **Visual & telemetry proof:** Use a PlayMode test camera (`ScreenCapture.CaptureScreenshot` or `RenderTexture` PNG write to an untracked temp/artifact dir) plus `ProfilerRecorder` / GC-alloc checks when runnable, or use a connected **Unity MCP** server for live scene inspection and captures.
  - **Honest gap reporting:** If Unity Editor/CLI and Unity MCP are unavailable in the current environment, run `dotnet` / C# static checks if present, keep scene/prefab wiring explicit in **Next steps**, and state the unverified gap plainly—never claim Unity compiled without running it.
