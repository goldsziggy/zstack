import test from 'node:test';
import assert from 'node:assert/strict';
import { access, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import path from 'node:path';
import {
  copyAntigravityPackage,
  copyEntry,
  copyGameDirectorAntigravityPackage,
  copyGameDirectorPackage,
  copyPackage,
  copyZstackAntigravityBundle,
  createZip,
  GAME_DIRECTOR_DIR,
} from '../scripts/lib/package.mjs';
import { CORE_SKILLS, GAME_DIRECTOR_SKILLS, GAMESTUDIO_REFS, GAMESTUDIO_ROLES, syncAntigravity } from '../scripts/sync-antigravity.mjs';
import { validateRoot } from '../scripts/validate.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = async rel => (await readFile(new URL(`../${rel}`, import.meta.url), 'utf8')).replace(/\r\n/g, '\n');

async function fullRepoFixture(t) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'zstack-gd-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await copyPackage(root, dir);
  await copyAntigravityPackage(root, path.join(dir, 'antigravity'));
  await copyEntry(path.join(root, GAME_DIRECTOR_DIR), path.join(dir, GAME_DIRECTOR_DIR));
  // Restore multi-plugin marketplace catalog matching full repo root.
  await writeFile(path.join(dir, '.github/plugin/marketplace.json'), await readFile(path.join(root, '.github/plugin/marketplace.json')));
  return dir;
}

test('game-director companion plugin ships 1 agent, 26 skills (10 synced core + game-director & gamestudio entry points + 14 game skills) and exact Constitution parity', async () => {
  const result = await validateRoot(root);
  assert.deepEqual(result.errors, []);
  assert.ok(result.gameDirector, 'validateRoot checks plugins/game-director');
  assert.equal(result.gameDirector.agents, 1);
  assert.equal(result.gameDirector.skills, CORE_SKILLS.length + GAME_DIRECTOR_SKILLS.length);
  assert.equal(result.gameDirector.skills, 26);
  assert.equal(result.gameDirector.antigravity.agents, 1);
  assert.equal(result.gameDirector.antigravity.skills, CORE_SKILLS.length + GAME_DIRECTOR_SKILLS.length);

  // Exact Constitution parity across root, Copilot game-director, and Antigravity game-director.
  const rootArticles = await read('skills/constitution/articles.md');
  const rootConst = await read('skills/constitution/SKILL.md');
  assert.equal(await read(`${GAME_DIRECTOR_DIR}/skills/constitution/articles.md`), rootArticles);
  assert.equal(await read(`${GAME_DIRECTOR_DIR}/skills/constitution/SKILL.md`), rootConst);
  assert.equal(await read(`${GAME_DIRECTOR_DIR}/antigravity/skills/constitution/articles.md`), rootArticles);
  assert.equal(await read(`${GAME_DIRECTOR_DIR}/antigravity/skills/constitution/SKILL.md`), rootConst);

  // Core's ziggy entry-point skill is not copied into companion game-director.
  await assert.rejects(access(path.join(root, GAME_DIRECTOR_DIR, 'skills/ziggy')), { code: 'ENOENT' });
  await assert.rejects(access(path.join(root, GAME_DIRECTOR_DIR, 'antigravity/skills/ziggy')), { code: 'ENOENT' });

  // All 4 engines + economy/loops + 6 SOPs present and reachable from agents and game-director entry point.
  const copilotAgent = await read(`${GAME_DIRECTOR_DIR}/com.github.copilot/agents/game-director.agent.md`);
  const agyAgent = await read(`${GAME_DIRECTOR_DIR}/antigravity/agents/game-director.md`);
  const gdSkill = await read(`${GAME_DIRECTOR_DIR}/skills/game-director/SKILL.md`);
  assert.equal(await read(`${GAME_DIRECTOR_DIR}/antigravity/skills/game-director/SKILL.md`), gdSkill);
  assert.ok(Buffer.byteLength(gdSkill) <= 8192, 'game-director entry-point skill stays within 8 KiB');
  for (const skill of ['constitution', 'game-design', 'game-economy-and-loops', 'game-architecture', 'game-feel-and-levels', 'engine-threejs', 'engine-unity', 'engine-unreal', 'engine-godot', 'sop-vertical-slice', 'sop-feature-factory', 'sop-reference-study', 'sop-balance-pass', 'sop-perf-audit', 'sop-playtest']) {
    assert.ok(copilotAgent.includes(`\`${skill}\``), `Copilot game-director references ${skill}`);
    assert.ok(agyAgent.includes(`\`${skill}\``), `Antigravity game-director references ${skill}`);
    assert.ok(gdSkill.includes(`\`${skill}\``), `game-director entry-point skill references ${skill}`);
  }

  // /gamestudio peer entry point stays byte-synced, <= 8 KiB, swarm-first, and keeps all 11 role charters private.
  const gsSkill = await read(`${GAME_DIRECTOR_DIR}/skills/gamestudio/SKILL.md`);
  assert.equal(await read(`${GAME_DIRECTOR_DIR}/antigravity/skills/gamestudio/SKILL.md`), gsSkill);
  assert.ok(Buffer.byteLength(gsSkill) <= 8192, 'gamestudio entry-point skill stays within 8 KiB');
  assert.equal(GAMESTUDIO_ROLES.length, 11);
  for (const role of GAMESTUDIO_ROLES) {
    assert.ok(gsSkill.includes(`(roles/${role}.md)`), `gamestudio links private role ${role}`);
    assert.equal(
      await read(`${GAME_DIRECTOR_DIR}/antigravity/skills/gamestudio/roles/${role}.md`),
      await read(`${GAME_DIRECTOR_DIR}/skills/gamestudio/roles/${role}.md`),
    );
  }
  for (const ref of GAMESTUDIO_REFS) {
    assert.ok(gsSkill.includes(`(references/${ref}.md)`), `gamestudio links private reference ${ref}`);
    assert.equal(
      await read(`${GAME_DIRECTOR_DIR}/antigravity/skills/gamestudio/references/${ref}.md`),
      await read(`${GAME_DIRECTOR_DIR}/skills/gamestudio/references/${ref}.md`),
    );
  }

  // Progressive-discovery deep references stay linked and byte-synced across Copilot & Antigravity.
  const expectedProgressiveRefs = [
    ['game-feel-and-levels', 'combat-feel-field-notes.md'],
    ['game-feel-and-levels', 'camera-and-3cs-field-notes.md'],
    ['game-feel-and-levels', 'level-and-encounter-field-notes.md'],
    ['game-feel-and-levels', 'game-ui-and-polish-field-notes.md'],
    ['game-feel-and-levels', '3d-modeling-and-rigging-field-notes.md'],
    ['game-feel-and-levels', '2d-sprite-and-atlas-field-notes.md'],
    ['game-feel-and-levels', 'environments-as-code-templates.md'],
    ['game-design', 'storytelling-laws.md'],
    ['game-economy-and-loops', 'progression-and-ftue-field-notes.md'],
    ['game-architecture', 'game-systems-and-ai-patterns.md'],
  ];
  for (const [skillName, refFile] of expectedProgressiveRefs) {
    const skillBody = await read(`${GAME_DIRECTOR_DIR}/skills/${skillName}/SKILL.md`);
    assert.ok(skillBody.includes(`(references/${refFile})`), `${skillName}/SKILL.md links references/${refFile}`);
    assert.equal(
      await read(`${GAME_DIRECTOR_DIR}/antigravity/skills/${skillName}/references/${refFile}`),
      await read(`${GAME_DIRECTOR_DIR}/skills/${skillName}/references/${refFile}`),
      `Antigravity parity for ${skillName}/references/${refFile}`,
    );
  }
});

test('validateRoot catches game-director tool restrictions, SOP defects, gamestudio role privacy violations, manifest drift and skill drift', async t => {
  const dir = await fullRepoFixture(t);

  // Copilot tools restriction rejected
  const copilotAgentPath = path.join(dir, GAME_DIRECTOR_DIR, 'com.github.copilot/agents/game-director.agent.md');
  const copilotOrig = await readFile(copilotAgentPath, 'utf8');
  await writeFile(copilotAgentPath, copilotOrig.replace('user-invocable: true', 'user-invocable: true\ntools: [view]'));
  assert.match((await validateRoot(dir)).errors.join('\n'), /game-director must not restrict tools/);
  await writeFile(copilotAgentPath, copilotOrig);

  // Antigravity unverified tool rejected
  const agyAgentPath = path.join(dir, GAME_DIRECTOR_DIR, 'antigravity/agents/game-director.md');
  const agyOrig = await readFile(agyAgentPath, 'utf8');
  await writeFile(agyAgentPath, agyOrig.replace('  - list_plugin_accounts', '  - list_plugin_accounts\n  - fake_unity_tool'));
  assert.match((await validateRoot(dir)).errors.join('\n'), /unverified Antigravity tool "fake_unity_tool"/);
  await writeFile(agyAgentPath, agyOrig);

  // Broken game SOP Article citation rejected
  const sopPath = path.join(dir, GAME_DIRECTOR_DIR, 'skills/sop-vertical-slice/SKILL.md');
  const sopOrig = await readFile(sopPath, 'utf8');
  await writeFile(sopPath, sopOrig.replace('Article 1', 'Article 99'));
  assert.match((await validateRoot(dir)).errors.join('\n'), /cites unknown Article 99/);
  await writeFile(sopPath, sopOrig);

  // Entry-point skill table drift rejected
  const gdSkillPath = path.join(dir, GAME_DIRECTOR_DIR, 'skills/game-director/SKILL.md');
  const gdSkillOrig = await readFile(gdSkillPath, 'utf8');
  await writeFile(gdSkillPath, gdSkillOrig.replace(/^\|[^\n]+\| `engine-godot` \|\n/m, ''));
  assert.match((await validateRoot(dir)).errors.join('\n'), /skills\/game-director\/SKILL\.md: skill table.*differs from operational skills/);
  await writeFile(gdSkillPath, gdSkillOrig);

  // Missing gamestudio private role link & leaked SKILL.md under roles/ rejected
  const gsSkillPath = path.join(dir, GAME_DIRECTOR_DIR, 'skills/gamestudio/SKILL.md');
  const gsSkillOrig = await readFile(gsSkillPath, 'utf8');
  await writeFile(gsSkillPath, gsSkillOrig.replace('(roles/ux-vfx.md)', '(roles/missing.md)'));
  assert.match((await validateRoot(dir)).errors.join('\n'), /missing relative link to roles\/ux-vfx\.md/);
  await writeFile(gsSkillPath, gsSkillOrig);

  const leakedRoleSkill = path.join(dir, GAME_DIRECTOR_DIR, 'skills/gamestudio/roles/SKILL.md');
  await writeFile(leakedRoleSkill, '---\nname: roles\ndescription: "Leaked nested skill should be rejected by validator."\n---\n');
  assert.match((await validateRoot(dir)).errors.join('\n'), /private gamestudio files must never use SKILL\.md/);
  await rm(leakedRoleSkill);

  // Sync drift caught and recovered cleanly by syncAntigravity
  const drifted = path.join(dir, GAME_DIRECTOR_DIR, 'antigravity/skills/gamestudio/roles/playtester.md');
  await writeFile(drifted, (await readFile(drifted, 'utf8')) + '\nDrift.\n');
  assert.match((await validateRoot(dir)).errors.join('\n'), /differs from plugins\/game-director\/skills\/gamestudio\/roles\/playtester\.md/);
  await syncAntigravity(dir);
  assert.deepEqual((await validateRoot(dir)).errors, []);
});

test('game-director packaging is deterministic and keeps ziggy standalone ZIP self-contained', async t => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'zstack-gd-pkg-'));
  t.after(() => rm(dir, { recursive: true, force: true }));

  const coreStage = path.join(dir, 'core');
  await copyPackage(root, coreStage);
  const coreCatalog = JSON.parse(await readFile(path.join(coreStage, '.github/plugin/marketplace.json'), 'utf8'));
  assert.deepEqual(coreCatalog.plugins.map(p => p.name), ['ziggy'], 'standalone ziggy ZIP omits companion plugins');
  await access(path.join(coreStage, 'skills/ziggy/SKILL.md'));
  await assert.rejects(access(path.join(coreStage, 'plugins')), { code: 'ENOENT' });

  const gdStage = path.join(dir, 'gd');
  await copyGameDirectorPackage(root, gdStage);
  await access(path.join(gdStage, 'plugin.json'));
  await access(path.join(gdStage, 'com.github.copilot/agents/game-director.agent.md'));
  await access(path.join(gdStage, 'skills/game-director/SKILL.md'));
  await access(path.join(gdStage, 'skills/gamestudio/SKILL.md'));
  await access(path.join(gdStage, 'skills/gamestudio/roles/playtester.md'));
  await access(path.join(gdStage, 'skills/gamestudio/references/studio-lexicon.md'));
  await assert.rejects(access(path.join(gdStage, 'skills/ziggy')), { code: 'ENOENT' });
  await access(path.join(gdStage, 'skills/constitution/articles.md'));
  await access(path.join(gdStage, 'skills/scout/scripts/repomap.mjs'));
  await access(path.join(gdStage, 'skills/game-economy-and-loops/SKILL.md'));
  const gdCatalog = JSON.parse(await readFile(path.join(gdStage, '.github/plugin/marketplace.json'), 'utf8'));
  assert.deepEqual(gdCatalog.plugins.map(p => p.name), ['game-director']);

  const gdAgyStage = path.join(dir, 'gd-agy');
  await copyGameDirectorAntigravityPackage(root, gdAgyStage);
  await access(path.join(gdAgyStage, 'plugin.json'));
  await access(path.join(gdAgyStage, 'agents/game-director.md'));
  await access(path.join(gdAgyStage, 'skills/game-director/SKILL.md'));
  await access(path.join(gdAgyStage, 'skills/gamestudio/SKILL.md'));
  await access(path.join(gdAgyStage, 'skills/gamestudio/roles/ux-vfx.md'));
  await access(path.join(gdAgyStage, 'skills/engine-unreal/SKILL.md'));
  await access(path.join(gdAgyStage, 'skills/sop-playtest/SKILL.md'));
  await access(path.join(gdAgyStage, 'hooks.json'));
  await access(path.join(gdAgyStage, 'README.md'));

  const unifiedStage = path.join(dir, 'zstack-agy');
  await copyZstackAntigravityBundle(root, unifiedStage);
  await access(path.join(unifiedStage, 'plugin.json'));
  await access(path.join(unifiedStage, 'agents/ziggy.md'));
  await access(path.join(unifiedStage, 'agents/game-director.md'));
  await access(path.join(unifiedStage, 'skills/ziggy/SKILL.md'));
  await access(path.join(unifiedStage, 'skills/game-director/SKILL.md'));
  await access(path.join(unifiedStage, 'skills/gamestudio/SKILL.md'));
  await access(path.join(unifiedStage, 'skills/gamestudio/roles/lead-designer.md'));
  await access(path.join(unifiedStage, 'skills/sop-playtest/SKILL.md'));
  await access(path.join(unifiedStage, 'hooks.json'));

  const zipA = path.join(dir, 'gd-a.zip');
  const zipB = path.join(dir, 'gd-b.zip');
  await createZip(gdStage, zipA, 'game-director');
  await createZip(gdStage, zipB, 'game-director');
  assert.deepEqual(await readFile(zipA), await readFile(zipB), 'game-director ZIP is deterministic');
});

test('gamestudio and game-feel-and-levels enforce diegetic-first menus, anti-SaaS/robotic guardrails, state-transition QA and lean 0-2 coordinator role reads', async () => {
  const gsSkill = await read(`${GAME_DIRECTOR_DIR}/skills/gamestudio/SKILL.md`);
  const uxRole = await read(`${GAME_DIRECTOR_DIR}/skills/gamestudio/roles/ux-vfx.md`);
  const qaRole = await read(`${GAME_DIRECTOR_DIR}/skills/gamestudio/roles/playtester.md`);
  const leadRole = await read(`${GAME_DIRECTOR_DIR}/skills/gamestudio/roles/lead-designer.md`);
  const artRole = await read(`${GAME_DIRECTOR_DIR}/skills/gamestudio/roles/art-director.md`);
  const uiNotes = await read(`${GAME_DIRECTOR_DIR}/skills/game-feel-and-levels/references/game-ui-and-polish-field-notes.md`);
  const combatNotes = await read(`${GAME_DIRECTOR_DIR}/skills/game-feel-and-levels/references/combat-feel-field-notes.md`);
  const camNotes = await read(`${GAME_DIRECTOR_DIR}/skills/game-feel-and-levels/references/camera-and-3cs-field-notes.md`);
  const playtestSop = await read(`${GAME_DIRECTOR_DIR}/skills/sop-playtest/SKILL.md`);

  assert.match(gsSkill, /0[–-]2`?\s+active\s+`roles/, 'Coordinator limits direct role reads to 0-2');
  assert.match(uxRole, /Diegesis\s+Ladder/i, 'ux-vfx enforces Diegesis Ladder');
  assert.match(uxRole, /SaaS/i, 'ux-vfx bans SaaS web forms/spreadsheets');
  assert.match(uxRole, /TRIS:/, 'ux-vfx bans leaked dev telemetry');
  assert.match(qaRole, /transitions/i, 'playtester audits live interactive transitions');
  assert.match(qaRole, /behind\s+dialogue/i, 'playtester auto-fails battles running behind blocking dialogue');
  assert.match(leadRole, /pose-?first/i, 'lead-designer requires pose-first telegraphs over red-circle crutches');
  assert.match(artRole, /diorama/i, 'art-director requires living dioramas over void mannequins');
  assert.match(uiNotes, /Per-?Pane\s+Split-?Screen/i, 'UI field notes enforce per-pane split-screen menu ownership');
  assert.match(combatNotes, /Anti-?Mash\s+Cadence/i, 'Combat field notes enforce anti-mash cadence/commitment');
  assert.match(camNotes, /Zero\s+Ice-?Skating/i, '3Cs field notes enforce stride-matched locomotion');
  assert.match(playtestSop, /SaaS\/spreadsheet/i, 'sop-playtest triages robotic SaaS/spreadsheet modals');
});

test('game-design, game-feel-and-levels, game-architecture, engine-threejs and gamestudio codify open-world RPG & split-screen UI/UX paradigms', async () => {
  const gameDesign = await read(`${GAME_DIRECTOR_DIR}/skills/game-design/SKILL.md`);
  const economy = await read(`${GAME_DIRECTOR_DIR}/skills/game-economy-and-loops/SKILL.md`);
  const archPatterns = await read(`${GAME_DIRECTOR_DIR}/skills/game-architecture/references/game-systems-and-ai-patterns.md`);
  const threejs = await read(`${GAME_DIRECTOR_DIR}/skills/engine-threejs/SKILL.md`);
  const uiNotes = await read(`${GAME_DIRECTOR_DIR}/skills/game-feel-and-levels/references/game-ui-and-polish-field-notes.md`);
  const combatNotes = await read(`${GAME_DIRECTOR_DIR}/skills/game-feel-and-levels/references/combat-feel-field-notes.md`);
  const levelNotes = await read(`${GAME_DIRECTOR_DIR}/skills/game-feel-and-levels/references/level-and-encounter-field-notes.md`);
  const modelNotes = await read(`${GAME_DIRECTOR_DIR}/skills/game-feel-and-levels/references/3d-modeling-and-rigging-field-notes.md`);
  const uxRole = await read(`${GAME_DIRECTOR_DIR}/skills/gamestudio/roles/ux-vfx.md`);
  const leadRole = await read(`${GAME_DIRECTOR_DIR}/skills/gamestudio/roles/lead-designer.md`);
  const techRole = await read(`${GAME_DIRECTOR_DIR}/skills/gamestudio/roles/tech-architect.md`);
  const modelerRole = await read(`${GAME_DIRECTOR_DIR}/skills/gamestudio/roles/modeler-3d.md`);

  // Combat math, boss contracts & asymmetric co-op ownership
  assert.match(gameDesign, /baseMaxHp/, 'game-design anchors scaled damage to immutable baseMaxHp');
  assert.match(gameDesign, /Rally\s+Join/i, 'game-design codifies asymmetric spatial Rally Join');
  assert.match(gameDesign, /firstImpactClaims|automatic.*refund/i, 'game-design codifies contested-action impact claims with refunds');
  assert.match(economy, /trade-?lock/i, 'game-economy-and-loops eliminates campaign external trade-locks');

  // Viewport-relative 1u scaling, per-pane split-screen scoping & shader identity masks
  assert.match(uiNotes, /--u\b/, 'UI field notes codify viewport-relative 1u / --u design-unit scaling');
  assert.match(uiNotes, /\.in-battle/, 'UI field notes scope battle HUD states per split-screen pane');
  assert.match(uiNotes, /menuOwner|P1\s*(?:<->|⇄)\s*P2/, 'UI field notes codify shared pause profile ownership switching');
  assert.match(combatNotes, /faceProtect/, 'Combat field notes protect face/emblem masks during shader tints');
  assert.match(modelNotes, /faceProtect/, '3D field notes codify shader appearance identity-mask guardrails');

  // Spatial solvers, leader-follower packs, single-pane RT budget & deterministic hooks
  assert.match(levelNotes, /flood-?fill/i, 'Level field notes codify grid flood-fill reachability verifiers');
  assert.match(archPatterns, /onFoeRemoved/, 'Architecture patterns codify unified multi-target slot promotion');
  assert.match(archPatterns, /\?jump=/, 'Architecture patterns codify non-destructive ?jump=<id> deep-links');
  assert.match(threejs, /loseContext/, 'Three.js adapter releases pre-flight WebGL2 probe contexts cleanly');
  assert.match(threejs, /\(pw,\s*ph\)/, 'Three.js adapter sizes split-screen post-FX RTs to single-pane (pw, ph)');

  // 3D procedural foliage, triplanar rocks, Kit landmarks & Meshopt GLB runtime pipeline
  assert.match(modelNotes, /mod\(cell\s*-\s*uCenter/i, '3D field notes codify toroidal GPU-wrapped grass');
  assert.match(modelNotes, /grassColor\(\)/, '3D field notes share grassColor() between terrain and grass');
  assert.match(modelNotes, /crown-ellipsoid\s+normal[\s\S]*mip\s*\*\s*0\.28/i, '3D field notes codify crown-blended leaf-card normals and mip alpha coverage boost');
  assert.match(modelNotes, /triplanar[\s\S]*Kit`?\s+geometry\s+merger/i, '3D field notes codify plane-sliced triplanar rocks and Kit merging');
  assert.match(modelNotes, /meshopt[\s\S]*Box3[\s\S]*fitSaddle[\s\S]*aimBone/i, '3D field notes codify Meshopt GLB diet, idle-pose Box3, auto-saddle fitting, and post-mixer aimBone overlays');
  assert.match(threejs, /mod\(cell\s*-\s*uCenter[\s\S]*grassColor\(\)/i, 'Three.js adapter codifies toroidal GPU grass and shared grassColor()');
  assert.match(threejs, /mip\s*\*\s*0\.28[\s\S]*customDepthMaterial/i, 'Three.js adapter codifies mip alpha boost, camera dither, and synced customDepthMaterial wind');
  assert.match(threejs, /addUpdateRange[\s\S]*TerrainLight/i, 'Three.js adapter codifies movement-gated dual-camera Scatter and TerrainLight');
  assert.match(threejs, /MeshoptDecoder[\s\S]*Box3[\s\S]*aimBone[\s\S]*probeGpu/i, 'Three.js adapter codifies lazy Meshopt streaming, idle-pose Box3, aimBone overlays, and probeGpu()');
  assert.match(archPatterns, /groundAt\(x,\s*z\)/, 'Architecture patterns codify analytic walkable deck overlays (groundAt)');
  assert.match(archPatterns, /meshopt[\s\S]*FALLBACK[\s\S]*probeGpu/i, 'Architecture patterns codify lazy Meshopt GLB streaming, FALLBACK clip chains, and probeGpu()');

  // Private Game Studio bench alignment
  assert.match(uxRole, /--u\b|1u\b/, 'ux-vfx role references viewport-relative 1u / --u scaling');
  assert.match(leadRole, /baseMaxHp/, 'lead-designer role references baseMaxHp scaling invariance');
  assert.match(techRole, /\(pw,\s*ph\)|\?jump/, 'tech-architect role references single-pane RT budget / ?jump hooks');
  assert.match(modelerRole, /core-`?blob`?[\s\S]*triplanar[\s\S]*Kit/i, 'modeler-3d role references core-blob leaf cards, triplanar rocks, and Kit merging');
  assert.match(modelerRole, /meshopt[\s\S]*Box3[\s\S]*fitSaddle[\s\S]*aimBone/i, 'modeler-3d role references Meshopt GLB diet, idle-pose Box3, fitSaddle, and post-mixer aimBone overlays');
});

test('gamestudio, game-feel-and-levels, level field notes and all four engine adapters codify Environments-as-Code First as the primary world-building strategy', async () => {
  const gsSkill = await read(`${GAME_DIRECTOR_DIR}/skills/gamestudio/SKILL.md`);
  const factoryModes = await read(`${GAME_DIRECTOR_DIR}/skills/gamestudio/references/factory-modes.md`);
  const lexicon = await read(`${GAME_DIRECTOR_DIR}/skills/gamestudio/references/studio-lexicon.md`);
  const levelRole = await read(`${GAME_DIRECTOR_DIR}/skills/gamestudio/roles/level-designer.md`);
  const artRole = await read(`${GAME_DIRECTOR_DIR}/skills/gamestudio/roles/art-director.md`);
  const modelerRole = await read(`${GAME_DIRECTOR_DIR}/skills/gamestudio/roles/modeler-3d.md`);
  const techRole = await read(`${GAME_DIRECTOR_DIR}/skills/gamestudio/roles/tech-architect.md`);
  const feelSkill = await read(`${GAME_DIRECTOR_DIR}/skills/game-feel-and-levels/SKILL.md`);
  const levelNotes = await read(`${GAME_DIRECTOR_DIR}/skills/game-feel-and-levels/references/level-and-encounter-field-notes.md`);
  const modelNotes = await read(`${GAME_DIRECTOR_DIR}/skills/game-feel-and-levels/references/3d-modeling-and-rigging-field-notes.md`);
  const vsSop = await read(`${GAME_DIRECTOR_DIR}/skills/sop-vertical-slice/SKILL.md`);
  const threejs = await read(`${GAME_DIRECTOR_DIR}/skills/engine-threejs/SKILL.md`);
  const godot = await read(`${GAME_DIRECTOR_DIR}/skills/engine-godot/SKILL.md`);
  const unity = await read(`${GAME_DIRECTOR_DIR}/skills/engine-unity/SKILL.md`);
  const unreal = await read(`${GAME_DIRECTOR_DIR}/skills/engine-unreal/SKILL.md`);

  // Studio-wide Environments-as-Code First mandate & hero-only external 3D boundary
  for (const [label, body] of [
    ['gamestudio/SKILL.md', gsSkill],
    ['factory-modes.md', factoryModes],
    ['studio-lexicon.md', lexicon],
    ['level-designer.md', levelRole],
    ['art-director.md', artRole],
    ['modeler-3d.md', modelerRole],
    ['tech-architect.md', techRole],
    ['game-feel-and-levels/SKILL.md', feelSkill],
    ['level-and-encounter-field-notes.md', levelNotes],
    ['3d-modeling-and-rigging-field-notes.md', modelNotes],
    ['sop-vertical-slice/SKILL.md', vsSop],
    ['engine-threejs/SKILL.md', threejs],
    ['engine-godot/SKILL.md', godot],
    ['engine-unity/SKILL.md', unity],
    ['engine-unreal/SKILL.md', unreal],
  ]) {
    assert.match(body, /Environments-as-Code/i, `${label} codifies Environments-as-Code strategy`);
  }

  assert.match(gsSkill, /strictly\s+for\s+rigged\s+hero\s+characters/i, 'gamestudio/SKILL.md locks hero-only external 3D boundary');
  assert.match(gsSkill, /world\s+uniform\/data-texture\s+bus/i, 'gamestudio/SKILL.md references shared world uniform/data-texture bus');
  assert.match(feelSkill, /strictly\s+for\s+organic\s+rigged\s+hero\s+characters/i, 'game-feel-and-levels locks hero-only external 3D boundary');
  assert.match(feelSkill, /texel-snapped\s+directional\s+shadows/i, 'game-feel-and-levels covers texel-snapped directional shadows');
  assert.match(modelNotes, /Asset\s+Allocation\s+Rule/i, '3D modeling field notes include explicit Asset Allocation Rule');

  // Complete 6-item (#17-#22) Environments-as-Code blueprint in level-and-encounter-field-notes.md
  assert.match(levelNotes, /22\s+Techniques/i, 'level field notes expanded to 22 techniques');
  assert.match(levelNotes, /##\s+3\.\s+Environments-as-Code\s+World-Building\s+Strategy/i, 'level field notes add Section 3 Environments-as-Code strategy');
  assert.match(levelNotes, /Shared\s+World\s+Uniform\s+&\s+Data-Texture\s+Bus/i, 'Technique #17 shared world bus present');
  assert.match(levelNotes, /Code-Derived\s+Minimaps/i, 'Technique #18 code-derived minimaps present');
  assert.match(levelNotes, /Spline-Graded\s+Trails\s+&\s+Automatic\s+Bridges/i, 'Technique #19 spline-graded trails & auto-bridges present');
  assert.match(levelNotes, /Texel-Snapped\s+Shadows\s+&\s+Live\s+IBL/i, 'Technique #20 texel-snapped shadows & live IBL present');
  assert.match(levelNotes, /Heightfield-Depth\s+Water[\s\S]*mod\(p\s*-\s*cameraPosition,\s*BOX\)/i, 'Technique #21 heightfield-depth water & camera-wrapped 3D weather present');
  assert.match(levelNotes, /Declarative\s+`Kit`\s+Architecture[\s\S]*strictly\s+for\s+organic\s+rigged\s+characters/i, 'Technique #22 Kit vs. hero rigged GLB boundary present');

  // All 4 engine adapters expose engine-native Environments-as-Code stacks + hero-only external 3D boundaries
  assert.match(threejs, /PMREMGenerator[\s\S]*round\(pos\s*\/\s*texel\)\s*\*\s*texel[\s\S]*uHeight`-depth\s+`Water`[\s\S]*mod\(p\s*-\s*cameraPosition,\s*BOX\)/i, 'engine-threejs covers PMREM IBL, texel-snapped shadows, uHeight water, and camera-wrapped particles');
  assert.match(godot, /SurfaceTool[\s\S]*ArrayMesh[\s\S]*MultiMeshInstance3D[\s\S]*ImageTexture[\s\S]*global\s+uniform[\s\S]*GPUParticles3D/i, 'engine-godot covers SurfaceTool/ArrayMesh, MultiMeshInstance3D, ImageTexture, global uniform, and GPUParticles3D');
  assert.match(godot, /strictly\s+for\s+organic\s+rigged\s+hero\s+characters/i, 'engine-godot locks hero-only .glb boundary');
  assert.match(unity, /Mesh\.MeshDataArray[\s\S]*Graphics\.RenderMeshInstanced[\s\S]*RGHalf[\s\S]*Shader\.SetGlobal/i, 'engine-unity covers MeshDataArray, RenderMeshInstanced, RGHalf/RGBA32, and Shader.SetGlobal*');
  assert.match(unity, /strictly\s+for\s+organic\s+rigged\s+hero\s+characters/i, 'engine-unity locks hero-only FBX/GLB boundary');
  assert.match(unreal, /FDynamicMesh3[\s\S]*UDynamicMeshComponent[\s\S]*PCG[\s\S]*UHierarchicalInstancedStaticMeshComponent[\s\S]*UMaterialParameterCollection/i, 'engine-unreal covers FDynamicMesh3, PCG, HISM, and MPC world bus');
  assert.match(unreal, /strictly\s+for\s+organic\s+rigged\s+hero\s+characters/i, 'engine-unreal locks hero-only FBX/GLB boundary');
});
