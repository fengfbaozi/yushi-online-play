/*!
 * @adatechnology/game-vfx-three 0.12.3 (IIFE global build)
 * Source: https://github.com/Andersonfrfilho/adatechnology-game-kit
 * License: MIT, Copyright (c) 2026 Anderson Fernandes (full license text below and in LICENSE-adatechnology.txt)
 *
 * MIT License
 * 
 * Copyright (c) 2026 Anderson Fernandes
 * 
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 * 
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 * 
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 * 
 */
"use strict";
var GameVfxThree = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod2) => __copyProps(__defProp({}, "__esModule", { value: true }), mod2);

  // src/index.ts
  var index_exports = {};
  __export(index_exports, {
    GLOW_FRAGMENT: () => GLOW_FRAGMENT,
    GLOW_VERTEX: () => GLOW_VERTEX,
    LIGHT_SMOKE: () => LIGHT_SMOKE,
    PUFF_FRAGMENT: () => PUFF_FRAGMENT,
    PUFF_VERTEX: () => PUFF_VERTEX,
    RING_FRAGMENT: () => RING_FRAGMENT,
    RING_VERTEX: () => RING_VERTEX,
    SHELL_FRAGMENT: () => SHELL_FRAGMENT,
    SHELL_VERTEX: () => SHELL_VERTEX,
    SOFT_PUFF_FRAGMENT: () => SOFT_PUFF_FRAGMENT,
    SOFT_PUFF_VERTEX: () => SOFT_PUFF_VERTEX,
    SPARK_FRAGMENT: () => SPARK_FRAGMENT,
    SPARK_VERTEX: () => SPARK_VERTEX,
    SPRITE_FRAGMENT: () => SPRITE_FRAGMENT,
    SPRITE_VERTEX: () => SPRITE_VERTEX,
    VFX_LAYERS: () => VFX_LAYERS2,
    WATER_COLUMN_FRAGMENT: () => WATER_COLUMN_FRAGMENT,
    WATER_COLUMN_VERTEX: () => WATER_COLUMN_VERTEX,
    WATER_SPRITE_FRAGMENT: () => WATER_SPRITE_FRAGMENT,
    WATER_SPRITE_VERTEX: () => WATER_SPRITE_VERTEX,
    WATER_SURFACE_FRAGMENT: () => WATER_SURFACE_FRAGMENT,
    WATER_SURFACE_VERTEX: () => WATER_SURFACE_VERTEX,
    benchText: () => benchText,
    benchTexts: () => benchTexts,
    createGroundPatch: () => createGroundPatch,
    createMarkLayer: () => createMarkLayer,
    createScreenOverlay: () => createScreenOverlay,
    createSpriteLayer: () => createSpriteLayer,
    createVfxRenderer: () => createVfxRenderer,
    createVfxTestModule: () => createVfxTestModule,
    createWaterEffectsLayer: () => createWaterEffectsLayer,
    resolvePuffLook: () => resolvePuffLook
  });

  // ../game-contracts/dist/index.js
  var DEFAULT_BLAST_IMPULSE = { bodyArea: 0.7, lift: 0, groundReflection: 0.8, minSpeed: 0.3, tntPerJoule: 0.24 / 2e5 };
  var DEFAULT_BLAST_SHOVE = {
    coupling: 0.02,
    maxSpeed: 20,
    lift: 0.3,
    groundReflection: DEFAULT_BLAST_IMPULSE.groundReflection,
    minSpeed: 0.3,
    falloffPower: 2
  };
  var DEFAULT_COST_ALLOCATION_BYTES = 1024 * 1024;
  var SmokeCause = { STEAM: "steam", OIL: "oil", FIRE: "fire" };
  var SMOKE_COLOR_OF_CAUSE = { [SmokeCause.STEAM]: 14870248, [SmokeCause.OIL]: 1776412, [SmokeCause.FIRE]: 5593436 };
  var DEFERRED_QUEUE_ID = {
    DESTRUCTION_EVENTS: "destruction.events",
    BREACH_PAINT: "floorplan.breach-paint",
    BREACH_CUT: "floorplan.breach-cut",
    AUDIO_VOICES: "audio.voices",
    VEHICLE_CREASE: "vehicles.crease",
    AUDIO_OCCLUSION: "audio.occlusion",
    FLUID_FILM: "fluids.film",
    VEHICLE_LOD_BATCH: "vehicles.lod-batch",
    SETTLED_BATCH: "destruction.settled-batch",
    STATIC_BATCH: "render.static-batch",
    ANIMALS_STATIC_BATCH: "animals.static-batch",
    CHARACTERS_STATIC_BATCH: "characters.static-batch",
    HOUSE_SHADOW_BATCH: "floorplan.shadow-batch",
    DESTRUCTION_PREFIT: "destruction.prefit",
    DESTRUCTION_TUBES: "destruction.tubes",
    BLOW_DECISION: "weapons.blow-decision"
  };
  var DEFERRED_PRIORITY = {
    [DEFERRED_QUEUE_ID.DESTRUCTION_EVENTS]: { priority: 300, phase: "present" },
    // every frame: the walls cut since the last frame are painted once each, and a hole must show in the frame of the blast
    [DEFERRED_QUEUE_ID.BREACH_CUT]: { priority: 260, phase: "present", minEveryFrames: 1 },
    [DEFERRED_QUEUE_ID.BREACH_PAINT]: { priority: 250, phase: "present", minEveryFrames: 1 },
    [DEFERRED_QUEUE_ID.AUDIO_VOICES]: { priority: 200, phase: "idle", reserveMs: 1 },
    [DEFERRED_QUEUE_ID.AUDIO_OCCLUSION]: { priority: 190, phase: "idle", minEveryFrames: 8 },
    [DEFERRED_QUEUE_ID.FLUID_FILM]: { priority: 120, phase: "idle", minEveryFrames: 2 },
    [DEFERRED_QUEUE_ID.VEHICLE_CREASE]: { priority: 100, phase: "idle" },
    [DEFERRED_QUEUE_ID.VEHICLE_LOD_BATCH]: { priority: 90, phase: "idle", minEveryFrames: 4 },
    [DEFERRED_QUEUE_ID.SETTLED_BATCH]: { priority: 70, phase: "idle", minEveryFrames: 8 },
    [DEFERRED_QUEUE_ID.STATIC_BATCH]: { priority: 60, phase: "idle", minEveryFrames: 8 },
    [DEFERRED_QUEUE_ID.ANIMALS_STATIC_BATCH]: { priority: 60, phase: "idle", minEveryFrames: 8 },
    [DEFERRED_QUEUE_ID.CHARACTERS_STATIC_BATCH]: { priority: 60, phase: "idle", minEveryFrames: 8 },
    [DEFERRED_QUEUE_ID.HOUSE_SHADOW_BATCH]: { priority: 50, phase: "idle", minEveryFrames: 8 },
    [DEFERRED_QUEUE_ID.DESTRUCTION_PREFIT]: { priority: 40, phase: "idle", minEveryFrames: 30 },
    // the broken tubes a worker did not draw within their kind's `latencyFrames` (shapes.tube), built here one per unit: they show before the draw, at least one a frame
    [DEFERRED_QUEUE_ID.DESTRUCTION_TUBES]: { priority: 240, phase: "present", minEveryFrames: 1 },
    // where a melee blow lands, decided while the tool is held up and aimed, before the attack asks it: what isn't ready by then is decided at once (presentation: the hit is the game's)
    [DEFERRED_QUEUE_ID.BLOW_DECISION]: { priority: 150, phase: "idle", minEveryFrames: 2 }
  };
  var MUST_DRAIN_QUEUE_IDS = /* @__PURE__ */ new Set([DEFERRED_QUEUE_ID.DESTRUCTION_EVENTS, DEFERRED_QUEUE_ID.BREACH_CUT]);
  var BODY_FOAM_SURFACES = ["hands", "arms", "torso", "hair", "mouth"];
  var WASH_SURFACES = [...BODY_FOAM_SURFACES, "brush"];
  var KIT_ORIGIN_KEY = "kitOrigin";
  function markKitOrigin(object, origin) {
    const node = object;
    node.userData = node.userData ?? {};
    node.userData[KIT_ORIGIN_KEY] = { ...origin };
    return object;
  }
  var SURFACE_IDS = ["concrete", "asphalt", "wood", "tile", "dirt", "grass", "gravel", "sand", "metal", "water", "glass", "carpet"];
  var GAIT_IDS = ["walk", "run"];
  var LANDING_IDS = ["light", "heavy"];
  var BODY_SOUND_IDS = [
    "jump",
    "cloth_rustle",
    "body_fall",
    "fall_damage",
    "player_hurt",
    "player_breath_run",
    "player_death",
    "bite",
    "grab",
    "punch_swing",
    "punch_hit_body",
    "punch_hit_face",
    "punch_hit_object",
    "kick_swing",
    "kick_hit",
    "kick_hit_object",
    "shove_two_hands",
    "knife_swing",
    "knife_stab",
    "knife_slash",
    "knife_hit_object",
    "blunt_swing",
    "blunt_hit",
    "blunt_hit_object",
    "axe_swing",
    "axe_chop",
    "axe_hit_object"
  ];
  var footstepSoundId = (surface, gait) => `footstep_${surface}_${gait}`;
  var FOOTSTEP_SOUND_IDS = SURFACE_IDS.flatMap((surface) => GAIT_IDS.map((gait) => footstepSoundId(surface, gait)));
  var LAND_SOUND_IDS = SURFACE_IDS.flatMap((surface) => LANDING_IDS.map((landing) => `land_${surface}_${landing}`));
  var BODY_FOLEY_IDS = [...FOOTSTEP_SOUND_IDS, ...LAND_SOUND_IDS, ...BODY_SOUND_IDS];
  var WORKER_KIND_ID = {
    GROUND_TILES: "destruction.ground-tiles",
    CROWD_PHYSICS: "crowd.physics",
    PIECE_BOXES: "destruction.piece-boxes",
    STATIC_COLLIDERS: "destruction.static-colliders",
    SHAPES_GENERATE: "shapes.generate",
    SHAPES_TUBE: "shapes.tube",
    WORLD_REGION: "world.region",
    VEHICLE_HULL_PLAN: "vehicles.hull-plan",
    VEHICLE_DOOR_SKIN: "vehicles.door-skin",
    VEHICLE_DOOR_TEAR: "vehicles.door-tear",
    CHARACTER_GROUND_KEYS: "characters.ground-keys",
    CHARACTER_STAGE_INTERACTION: "characters.stage-interaction",
    CHARACTER_KICK_KEYS: "characters.kick-keys",
    CHARACTER_STEPPING_KEYS: "characters.stepping-keys",
    CHARACTER_SKIN_WEIGHTS: "characters.skin-weights",
    CHARACTER_JOINT_REACH: "characters.joint-reach"
  };
  var WORKER_KIND_DEFAULTS = {
    [WORKER_KIND_ID.GROUND_TILES]: { lane: "sim", priority: 300, latencyFrames: 2, late: "sync" },
    [WORKER_KIND_ID.CROWD_PHYSICS]: { lane: "sim", priority: 250, latencyFrames: 1, late: "sync" },
    [WORKER_KIND_ID.PIECE_BOXES]: { lane: "sim", priority: 200, latencyFrames: 2, late: "sync" },
    [WORKER_KIND_ID.STATIC_COLLIDERS]: { lane: "build", priority: 150, late: "sync" },
    [WORKER_KIND_ID.SHAPES_GENERATE]: { lane: "build", priority: 100, late: "sync" },
    // a broken tube's drawing (a spun pole after a round, a block knocked out, a cut): presentation the page waits for while the old drawing stays, ahead of the colliders and
    // the shapes of a load. `keep-waiting`: with a worker it never falls back onto the main thread by itself (a stretch broken all over is 0.2 to 0.7 s); the renderer that asked
    // takes it here itself when something must read the drawing at once, or once `latencyFrames` went by with no answer (a second at 60 Hz: a worker stuck or gone, not slow),
    // then one tube per unit of its `destruction.tubes` queue in the host's frame budget (game-destruction-three)
    [WORKER_KIND_ID.SHAPES_TUBE]: { lane: "build", priority: 160, latencyFrames: 60, late: "keep-waiting" },
    [WORKER_KIND_ID.WORLD_REGION]: { lane: "background", priority: 10, latencyFrames: 10, late: "drop" },
    [WORKER_KIND_ID.VEHICLE_HULL_PLAN]: { lane: "build", priority: 120, late: "keep-waiting" },
    [WORKER_KIND_ID.VEHICLE_DOOR_SKIN]: { lane: "build", priority: 110, late: "keep-waiting" },
    // a torn door's cut after the blast's dent: the leaf leaves in a fixed frame, so the lane is `sim` (the same bytes with or without a worker); 12 frames = 200 ms at 60 Hz, sized from the kernel measured in a real worker (80-93 ms, plus the copy and one turn of the event loop)
    [WORKER_KIND_ID.VEHICLE_DOOR_TEAR]: { lane: "sim", priority: 260, latencyFrames: 11, late: "sync" },
    // a body's ground clip and a staged interaction between two bodies: generation the page asks for when an animation or an action is picked, awaited (the body stands at rest
    // until its keys come). `build`, never a frame's deadline; `keep-waiting`: a solve takes 0.05 to 27 s, and with a worker it must never fall back onto the main thread (with no
    // worker the coordinator still runs it there, one job per macrotask). The action pressed is one job the user waits for: ahead of the clips of a whole row.
    [WORKER_KIND_ID.CHARACTER_GROUND_KEYS]: { lane: "build", priority: 115, late: "keep-waiting" },
    [WORKER_KIND_ID.CHARACTER_STAGE_INTERACTION]: { lane: "build", priority: 125, late: "keep-waiting" },
    // a body's kick clip (`characters.kick-keys`): solved when a body takes its guard, before it kicks; the same lane and wait as its ground clips (a solve takes 2 to 20 ms a clip)
    [WORKER_KIND_ID.CHARACTER_KICK_KEYS]: { lane: "build", priority: 118, late: "keep-waiting" },
    // the steps of a body's stumble (`characters.stepping-keys`: a shove's or a bump's steps, by way and count): asked when the body is bumped or ahead of it; a solve takes 30 to 200 ms a plan
    [WORKER_KIND_ID.CHARACTER_STEPPING_KEYS]: { lane: "build", priority: 119, late: "keep-waiting" },
    // the skin weights of a body baked for the GPU (`characters.skin-weights`, game-characters-three's `mannequin-gpu`): asked while an area loads (`warm`), ahead of the crowd that
    // draws it; ~250 ms a kind of body. `background` under every clip a body waits for; 120 frames (2 s at 60 Hz) is its deadline, `keep-waiting` past it (never back on the main thread)
    [WORKER_KIND_ID.CHARACTER_SKIN_WEIGHTS]: { lane: "background", priority: 60, latencyFrames: 120, late: "keep-waiting" },
    // how far a body's joints go from its axis over every animation of the catalogue (`characters.joint-reach`, the mannequin area's row spacing): asked when the area opens, which
    // spaces the row by a provisional reach until the answers come; 2 to 3 s a body. `build`, `keep-waiting`: with a worker it never falls back onto the main thread
    [WORKER_KIND_ID.CHARACTER_JOINT_REACH]: { lane: "build", priority: 90, late: "keep-waiting" }
  };

  // ../game-vfx/dist/index.js
  var __defProp2 = Object.defineProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp2(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
  var AREA_CAP_GAME = { radius: 40, window: 4, count: 6, excessScale: 0.3 };
  function createAreaCap(cap) {
    const recent = [];
    const spare = [];
    const radiusSquared = cap.radius * cap.radius;
    return {
      register(time, x, z) {
        let kept = 0;
        for (const entry2 of recent) {
          if (time - entry2.time < cap.window) recent[kept++] = entry2;
          else spare.push(entry2);
        }
        recent.length = kept;
        let near = 0;
        for (const entry2 of recent) if ((entry2.x - x) ** 2 + (entry2.z - z) ** 2 < radiusSquared) near++;
        const entry = spare.pop() ?? { time: 0, x: 0, z: 0 };
        entry.time = time;
        entry.x = x;
        entry.z = z;
        recent.push(entry);
        return near >= cap.count ? cap.excessScale : 1;
      },
      clear() {
        for (const entry of recent) spare.push(entry);
        recent.length = 0;
      }
    };
  }
  var PROFILES = {
    high: { puffs: 2600, sparks: 3200, glows: 320, chunks: 300, sprites: { add: 9e3, normal: 9e3 }, streaks: 3e3, debris: 500 },
    medium: { puffs: 1300, sparks: 1600, glows: 160, chunks: 150, sprites: { add: 1500, normal: 600 }, streaks: 1e3, debris: 120 },
    low: { puffs: 260, sparks: 800, glows: 80, chunks: 120, sprites: { add: 600, normal: 300 }, streaks: 400, debris: 60 }
  };
  var EVENT_BUDGET = { particles: 400, debris: 40, blastLights: 4, fireLights: 2 };
  function estimateCost(def) {
    const mushroom = def.mushroom ? def.mushroom.count + def.mushroom.stem : 0;
    return def.fireballs + def.smoke.count + def.dust.count + def.shrapnel.count + mushroom + (def.shrapnel.embers ?? 0);
  }
  var explosion_aliases_default = {
    carl_gustaf_84mm: "at4_84mm",
    vog_25: "m79_40mm",
    semtex: "c4"
  };
  var explosions_default = {
    m67: {
      id: "m67",
      lethal: 5,
      injury: 15,
      visualRadius: 1.3,
      fireballs: 16,
      heat: 1,
      smoke: {
        color: 6972767,
        count: 18,
        life: 5.5
      },
      dust: {
        color: 8221544,
        count: 30
      },
      shrapnel: {
        count: 150,
        kind: 0,
        speed: 34
      },
      chunks: {
        count: 14,
        colors: [
          3881528,
          2894634,
          4867650
        ],
        hot: 0.25
      },
      mark: {
        scorch: 1.7,
        crater: 0.9,
        dent: 0.25
      },
      flash: {
        light: 45,
        life: 0.45,
        color: 16752720,
        intensity: 6
      },
      shock: {
        duration: 0.32
      },
      shake: 1.1,
      push: 9,
      sources: [
        "lab:L796",
        "lab:L793"
      ]
    },
    molotov: {
      id: "molotov",
      lethal: 0,
      injury: 4,
      visualRadius: 1.1,
      fireballs: 24,
      fuel: true,
      heat: 0.95,
      heatLifeScale: 1.5,
      smoke: {
        color: 3814449,
        count: 3,
        life: 3.5
      },
      dust: {
        color: 8221544,
        count: 0
      },
      shrapnel: {
        count: 0,
        kind: 0,
        speed: 28
      },
      chunks: {
        count: 0,
        colors: [
          3881528,
          2894634,
          4867650
        ],
        hot: 0.3
      },
      mark: {
        scorch: 2.4
      },
      flash: {
        light: 22,
        life: 1.2,
        color: 16747066,
        intensity: 6
      },
      shock: false,
      shake: 0.25,
      push: 0,
      ignite: 4.2,
      sources: [
        "lab:L797",
        "lab:L793"
      ]
    },
    pipe_bomb: {
      id: "pipe_bomb",
      lethal: 3,
      injury: 10,
      visualRadius: 1,
      fireballs: 8,
      heat: 1,
      smoke: {
        color: 11841704,
        count: 26,
        life: 6,
        kind: 3
      },
      dust: {
        color: 8221544,
        count: 22
      },
      shrapnel: {
        count: 220,
        kind: 1,
        speed: 30,
        width: 0.03
      },
      chunks: {
        count: 8,
        colors: [
          5132886,
          3816768
        ],
        plate: true,
        casing: true,
        hot: 0.2
      },
      mark: {
        scorch: 1.3,
        crater: 0.7,
        dent: 0.18
      },
      flash: {
        light: 30,
        life: 0.45,
        color: 16752720,
        intensity: 6
      },
      shock: {
        duration: 0.32
      },
      shake: 1,
      push: 7,
      sources: [
        "lab:L798",
        "lab:L793"
      ]
    },
    propane_p13: {
      id: "propane_p13",
      lethal: 5,
      injury: 14,
      visualRadius: 2.2,
      fireballs: 34,
      fuel: true,
      heat: 1,
      smoke: {
        color: 3814449,
        count: 10,
        life: 8
      },
      dust: {
        color: 8221544,
        count: 26
      },
      shrapnel: {
        count: 70,
        kind: 0,
        speed: 28,
        embers: 30
      },
      chunks: {
        count: 8,
        colors: [
          3891098,
          2835824
        ],
        plate: true,
        casing: true,
        hot: 0.5
      },
      mark: {
        scorch: 2.6
      },
      flash: {
        light: 70,
        life: 1.1,
        color: 16751168,
        intensity: 6
      },
      shock: {
        duration: 0.32
      },
      shake: 1.4,
      push: 8,
      mushroom: {
        height: 7,
        radius: 2.6,
        count: 36,
        stem: 16,
        life: 8
      },
      residualFires: [
        {
          radius: 1.4,
          life: 7,
          rate: 20
        }
      ],
      ignite: 5,
      hotParts: true,
      sources: [
        "lab:L799",
        "lab:L793"
      ]
    },
    dynamite: {
      id: "dynamite",
      lethal: 4,
      injury: 12,
      visualRadius: 1.4,
      fireballs: 12,
      heat: 1,
      smoke: {
        color: 8019006,
        count: 24,
        life: 7
      },
      dust: {
        color: 8019006,
        count: 46
      },
      shrapnel: {
        count: 90,
        kind: 0,
        speed: 28
      },
      chunks: {
        count: 26,
        colors: [
          6965806,
          8018490,
          4863526
        ],
        hot: 0.15,
        speed: 1.2
      },
      mark: {
        scorch: 2.4,
        crater: 1.8,
        dent: 0.7
      },
      flash: {
        light: 55,
        life: 0.45,
        color: 16752720,
        intensity: 6
      },
      shock: {
        duration: 0.32
      },
      shake: 1.5,
      push: 10,
      sources: [
        "lab:L800",
        "lab:L793"
      ]
    },
    c4: {
      id: "c4",
      lethal: 6,
      injury: 18,
      visualRadius: 1.6,
      fireballs: 20,
      heat: 1.25,
      smoke: {
        color: 6972767,
        count: 22,
        life: 7
      },
      dust: {
        color: 9407106,
        count: 50
      },
      shrapnel: {
        count: 200,
        kind: 0,
        speed: 42
      },
      chunks: {
        count: 32,
        colors: [
          9078140,
          7301730,
          3881528
        ],
        hot: 0.3,
        speed: 1.4
      },
      mark: {
        scorch: 3,
        crater: 2.3,
        dent: 0.9
      },
      flash: {
        light: 90,
        life: 0.35,
        color: 16773328,
        intensity: 9
      },
      shock: {
        duration: 0.28
      },
      shake: 2.2,
      push: 13,
      sources: [
        "lab:L801",
        "lab:L793"
      ]
    },
    claymore: {
      id: "claymore",
      lethal: 15,
      injury: 50,
      visualRadius: 0.7,
      fireballs: 6,
      heat: 1,
      smoke: {
        color: 6972767,
        count: 8,
        life: 4
      },
      dust: {
        color: 8221544,
        count: 34
      },
      shrapnel: {
        count: 700,
        kind: 1,
        speed: 55,
        width: 0.025
      },
      chunks: {
        count: 6,
        colors: [
          3881528,
          2894634,
          4867650
        ],
        hot: 0.3
      },
      mark: {
        scorch: 0.9
      },
      flash: {
        light: 28,
        life: 0.45,
        color: 16752720,
        intensity: 6
      },
      shock: {
        duration: 0.32
      },
      shake: 1,
      push: 8,
      cone: {
        angle: 0,
        half: 0.5235987755982988,
        length: 50
      },
      directionBias: 2,
      sources: [
        "lab:L802",
        "lab:L793"
      ]
    },
    flashbang: {
      id: "flashbang",
      lethal: 0,
      injury: 10,
      visualRadius: 0.5,
      fireballs: 0,
      heat: 1,
      smoke: {
        color: 11841704,
        count: 10,
        life: 5,
        kind: 3
      },
      dust: {
        color: 8221544,
        count: 0
      },
      shrapnel: {
        count: 60,
        kind: 2,
        speed: 12
      },
      chunks: {
        count: 0,
        colors: [
          3881528,
          2894634,
          4867650
        ],
        hot: 0.3
      },
      mark: {
        scorch: 0.4
      },
      flash: {
        light: 160,
        life: 0.2,
        color: 16054015,
        intensity: 14,
        blinding: true
      },
      shock: false,
      shake: 0.4,
      push: 0,
      sources: [
        "lab:L803",
        "lab:L793"
      ]
    },
    m79_40mm: {
      id: "m79_40mm",
      lethal: 4,
      injury: 12,
      visualRadius: 1.1,
      fireballs: 14,
      heat: 1,
      smoke: {
        color: 6972767,
        count: 14,
        life: 5
      },
      dust: {
        color: 8221544,
        count: 24
      },
      shrapnel: {
        count: 130,
        kind: 0,
        speed: 28
      },
      chunks: {
        count: 12,
        colors: [
          3881528,
          2894634,
          4867650
        ],
        hot: 0.3
      },
      mark: {
        scorch: 1.5,
        crater: 0.8,
        dent: 0.22
      },
      flash: {
        light: 40,
        life: 0.45,
        color: 16752720,
        intensity: 6
      },
      shock: {
        duration: 0.32
      },
      shake: 1,
      push: 8,
      sources: [
        "lab:L804",
        "lab:L793"
      ]
    },
    m72_66mm: {
      id: "m72_66mm",
      lethal: 5,
      injury: 15,
      visualRadius: 1.5,
      fireballs: 22,
      heat: 1,
      smoke: {
        color: 6972767,
        count: 16,
        life: 3.6
      },
      dust: {
        color: 9407106,
        count: 30
      },
      shrapnel: {
        count: 180,
        kind: 0,
        speed: 40
      },
      chunks: {
        count: 24,
        colors: [
          9078140,
          7301730
        ],
        hot: 0.3
      },
      mark: {
        scorch: 2
      },
      flash: {
        light: 60,
        life: 0.45,
        color: 16752720,
        intensity: 6
      },
      shock: {
        duration: 0.32
      },
      shake: 1.5,
      push: 11,
      directionBias: 1.4,
      sources: [
        "lab:L805",
        "lab:L793"
      ]
    },
    at4_84mm: {
      id: "at4_84mm",
      lethal: 5,
      injury: 16,
      visualRadius: 1.7,
      fireballs: 26,
      heat: 1.15,
      smoke: {
        color: 6972767,
        count: 18,
        life: 3.6
      },
      dust: {
        color: 9407106,
        count: 34
      },
      shrapnel: {
        count: 220,
        kind: 0,
        speed: 46
      },
      chunks: {
        count: 30,
        colors: [
          9078140,
          7301730
        ],
        hot: 0.35
      },
      mark: {
        scorch: 2.2,
        crater: 1.4,
        dent: 0.5
      },
      flash: {
        light: 70,
        life: 0.45,
        color: 16752720,
        intensity: 6
      },
      shock: {
        duration: 0.32
      },
      shake: 1.7,
      push: 12,
      directionBias: 1.6,
      sources: [
        "lab:L806",
        "lab:L793"
      ]
    },
    pg7v: {
      id: "pg7v",
      lethal: 5,
      injury: 16,
      visualRadius: 1.8,
      fireballs: 28,
      heat: 1,
      smoke: {
        color: 6972767,
        count: 18,
        life: 3.6
      },
      dust: {
        color: 9407106,
        count: 34
      },
      shrapnel: {
        count: 200,
        kind: 0,
        speed: 42,
        embers: 20
      },
      chunks: {
        count: 28,
        colors: [
          9078140,
          7301730
        ],
        hot: 0.4
      },
      mark: {
        scorch: 2.2
      },
      flash: {
        light: 70,
        life: 0.45,
        color: 16752720,
        intensity: 6
      },
      shock: {
        duration: 0.32
      },
      shake: 1.7,
      push: 12,
      directionBias: 1.2,
      sources: [
        "lab:L807",
        "lab:L793"
      ]
    },
    fuel_barrel: {
      id: "fuel_barrel",
      lethal: 4,
      injury: 12,
      visualRadius: 1.9,
      fireballs: 28,
      fuel: true,
      heat: 1,
      smoke: {
        color: 3814449,
        count: 8,
        life: 8
      },
      dust: {
        color: 8221544,
        count: 22
      },
      shrapnel: {
        count: 60,
        kind: 0,
        speed: 28,
        embers: 24
      },
      chunks: {
        count: 10,
        colors: [
          10165272,
          5902864
        ],
        plate: true,
        casing: true,
        hot: 0.6
      },
      mark: {
        scorch: 2.4
      },
      flash: {
        light: 60,
        life: 1,
        color: 16748608,
        intensity: 6
      },
      shock: {
        duration: 0.32
      },
      shake: 1.2,
      push: 8,
      mushroom: {
        height: 6,
        radius: 2.1,
        count: 30,
        stem: 14,
        life: 8
      },
      residualFires: [
        {
          dx: 1.6,
          dz: 0.4,
          radius: 0.9,
          life: 6
        },
        {
          dx: -1.1,
          dz: 1.2,
          radius: 0.7,
          life: 5.5
        },
        {
          dx: -0.4,
          dz: -1.5,
          radius: 0.8,
          life: 6.5
        }
      ],
      ignite: 4,
      hotParts: true,
      sources: [
        "lab:L808",
        "lab:L793"
      ]
    },
    car_fuel_tank: {
      id: "car_fuel_tank",
      lethal: 5,
      injury: 14,
      visualRadius: 2.3,
      fireballs: 36,
      fuel: true,
      heat: 1,
      smoke: {
        color: 3814449,
        count: 12,
        life: 9
      },
      dust: {
        color: 8221544,
        count: 30
      },
      shrapnel: {
        count: 90,
        kind: 0,
        speed: 28,
        embers: 36
      },
      chunks: {
        count: 14,
        colors: [
          3881528,
          2894634,
          4867650
        ],
        plate: true,
        casing: true,
        hot: 0.5
      },
      mark: {
        scorch: 3.2
      },
      flash: {
        light: 80,
        life: 1.2,
        color: 16748608,
        intensity: 6
      },
      shock: {
        duration: 0.32
      },
      shake: 1.8,
      push: 9,
      mushroom: {
        height: 7.5,
        radius: 2.8,
        count: 40,
        stem: 16,
        life: 9
      },
      ignite: 5,
      hotParts: true,
      sources: [
        "lab:L809",
        "lab:L793"
      ]
    },
    fuel_pump: {
      id: "fuel_pump",
      lethal: 4,
      injury: 12,
      visualRadius: 1.7,
      fireballs: 24,
      fuel: true,
      heat: 1,
      smoke: {
        color: 3814449,
        count: 6,
        life: 7
      },
      dust: {
        color: 8221544,
        count: 16
      },
      shrapnel: {
        count: 60,
        kind: 0,
        speed: 28,
        embers: 16
      },
      chunks: {
        count: 12,
        colors: [
          14209732,
          2058810,
          9407106
        ],
        plate: true,
        casing: true,
        hot: 0.5
      },
      mark: {
        scorch: 2.4
      },
      flash: {
        light: 55,
        life: 0.9,
        color: 16748608,
        intensity: 6
      },
      shock: {
        duration: 0.32
      },
      shake: 1.2,
      push: 8,
      mushroom: {
        height: 5,
        radius: 1.8,
        count: 22,
        stem: 10,
        life: 7
      },
      residualFires: [
        {
          radius: 1.1,
          life: 14,
          rate: 22
        }
      ],
      ignite: 4,
      hotParts: true,
      sources: [
        "lab:L810",
        "lab:L793"
      ]
    },
    fuel_station_tank: {
      id: "fuel_station_tank",
      lethal: 12,
      injury: 30,
      visualRadius: 4.5,
      fireballs: 44,
      fuel: true,
      heat: 1,
      smoke: {
        color: 3814449,
        count: 20,
        life: 11
      },
      dust: {
        color: 8221544,
        count: 46
      },
      shrapnel: {
        count: 160,
        kind: 0,
        speed: 40,
        embers: 60
      },
      chunks: {
        count: 30,
        colors: [
          9407106,
          3881528,
          2058810
        ],
        hot: 0.5
      },
      mark: {
        scorch: 6,
        crater: 4,
        dent: 1.6
      },
      flash: {
        light: 140,
        life: 1.8,
        color: 16748608,
        intensity: 8
      },
      shock: {
        duration: 0.32
      },
      shake: 3,
      push: 14,
      mushroom: {
        height: 16,
        radius: 5.5,
        count: 60,
        stem: 26,
        life: 12,
        riseRate: 0.42
      },
      residualFires: [
        {
          radius: 3.2,
          life: 20,
          rate: 26,
          smoke: 1.4
        },
        {
          dx: 4,
          dz: 3,
          radius: 1.4,
          life: 16
        },
        {
          dx: -4,
          dz: 2,
          radius: 1.2,
          life: 15
        }
      ],
      ignite: 12,
      hotParts: true,
      sources: [
        "lab:L811",
        "lab:L793"
      ]
    },
    generic: {
      id: "generic",
      lethal: 5,
      injury: 15,
      visualRadius: 1.3,
      fireballs: 16,
      heat: 1,
      smoke: {
        color: 6972767,
        count: 18,
        life: 5.5
      },
      dust: {
        color: 8221544,
        count: 30
      },
      shrapnel: {
        count: 150,
        kind: 0,
        speed: 34
      },
      chunks: {
        count: 14,
        colors: [
          3881528,
          2894634,
          4867650
        ],
        hot: 0.25
      },
      mark: {
        scorch: 1.7,
        crater: 0.9,
        dent: 0.25
      },
      flash: {
        light: 45,
        life: 0.45,
        color: 16752720,
        intensity: 6
      },
      shock: {
        duration: 0.32
      },
      shake: 1.1,
      push: 9,
      sources: [
        "lab:L796",
        "lab:L793",
        "derived: the M67 profile, for a part with no explosive id; the caller scales it by injury / 15"
      ]
    }
  };
  var EXPLOSIONS = explosions_default;
  var EXPLOSION_ALIASES = explosion_aliases_default;
  var BYTE_MAX = 255;
  var SRGB_LINEAR_SLOPE = 0.0773993808;
  var SRGB_THRESHOLD = 0.04045;
  function hexToRgb(hex) {
    const whole = Math.floor(hex);
    return [(whole >> 16 & BYTE_MAX) / BYTE_MAX, (whole >> 8 & BYTE_MAX) / BYTE_MAX, (whole & BYTE_MAX) / BYTE_MAX];
  }
  function srgbChannelToLinear(channel) {
    return channel < SRGB_THRESHOLD ? channel * SRGB_LINEAR_SLOPE : Math.pow(channel * 0.9478672986 + 0.0521327014, 2.4);
  }
  function hexToLinearRgb(hex) {
    const [red, green, blue] = hexToRgb(hex);
    return [srgbChannelToLinear(red), srgbChannelToLinear(green), srgbChannelToLinear(blue)];
  }
  var SMOKE_COLORS = {
    grey: hexToLinearRgb(6972767),
    dark: hexToLinearRgb(4867136),
    black: hexToLinearRgb(3814449),
    brown: hexToLinearRgb(8019006),
    dust: hexToLinearRgb(8221544),
    concrete: hexToLinearRgb(9407106),
    white: hexToLinearRgb(11841704),
    blood: hexToLinearRgb(5901067),
    bile: hexToLinearRgb(8030762),
    gas: hexToLinearRgb(15265007)
  };
  var DEFAULT_GRAVITY = 9.8;
  var DEFAULT_WIND = { x: 0.55, y: 0, z: 0.2 };
  var OrderedPool = class {
    constructor(capacity, create, release) {
      __publicField(this, "capacity", capacity);
      __publicField(this, "create", create);
      __publicField(this, "release", release);
      __publicField(this, "items", []);
      __publicField(this, "spare", []);
    }
    get count() {
      return this.items.length;
    }
    /** A record to fill in. At capacity the record `victim` picks (default: the oldest) is dropped and reused. */
    acquire(victim) {
      if (this.items.length >= this.capacity) this.removeAt(victim ? victim(this.items) : 0);
      const record = this.spare.pop() ?? this.create();
      this.items.push(record);
      return record;
    }
    removeAt(index) {
      const record = this.items[index];
      if (record === void 0) return;
      for (let shifted = index; shifted < this.items.length - 1; shifted++) this.items[shifted] = this.items[shifted + 1];
      this.items.length -= 1;
      this.release?.(record);
      this.spare.push(record);
    }
    /** Keeps the records `keep` accepts, in the same order, without allocating. `context` goes to `keep` so no closure is needed per frame. */
    compact(keep2, context) {
      let write = 0;
      for (let read = 0; read < this.items.length; read++) {
        const record = this.items[read];
        if (keep2(record, context)) {
          this.items[write++] = record;
          continue;
        }
        this.release?.(record);
        this.spare.push(record);
      }
      this.items.length = write;
    }
    clear() {
      for (const record of this.items) {
        this.release?.(record);
        this.spare.push(record);
      }
      this.items.length = 0;
    }
  };
  var STANDING_RATIO = 1;
  var NO_HEADING = 1e-6;
  function axesOf(box) {
    const cx = Math.cos(box.rx), sx = Math.sin(box.rx), cy = Math.cos(box.ry), sy = Math.sin(box.ry), cz = Math.cos(box.rz), sz = Math.sin(box.rz);
    return [
      cy * cz,
      sx * sy * cz + cx * sz,
      sx * sz - cx * sy * cz,
      -cy * sz,
      cx * cz - sx * sy * sz,
      cx * sy * sz + sx * cz,
      sy,
      -sx * cy,
      cx * cy
    ];
  }
  var sizesOf = (box) => [box.sx, box.sy, box.sz];
  function worldHalfExtents(box, out) {
    const axes = axesOf(box);
    const hx = box.sx * 0.5, hy = box.sy * 0.5, hz = box.sz * 0.5;
    out.x = Math.abs(axes[0]) * hx + Math.abs(axes[3]) * hy + Math.abs(axes[6]) * hz;
    out.y = Math.abs(axes[1]) * hx + Math.abs(axes[4]) * hy + Math.abs(axes[7]) * hz;
    out.z = Math.abs(axes[2]) * hx + Math.abs(axes[5]) * hy + Math.abs(axes[8]) * hz;
  }
  function halfHeightOf(box) {
    const axes = axesOf(box);
    const sizes = sizesOf(box);
    return (Math.abs(axes[1]) * sizes[0] + Math.abs(axes[4]) * sizes[1] + Math.abs(axes[7]) * sizes[2]) * 0.5;
  }
  function canStandOn(axis2, sizes) {
    return sizes[axis2] <= Math.min(sizes[(axis2 + 1) % 3], sizes[(axis2 + 2) % 3]) * STANDING_RATIO;
  }
  function restingAxis(axes, sizes) {
    let best = 0;
    let bestScore = -1;
    for (let axis2 = 0; axis2 < 3; axis2++) {
      if (!canStandOn(axis2, sizes)) continue;
      const faceArea = sizes[(axis2 + 1) % 3] * sizes[(axis2 + 2) % 3];
      const score = Math.abs(axes[3 * axis2 + 1]) * faceArea;
      if (score > bestScore) {
        bestScore = score;
        best = axis2;
      }
    }
    return best;
  }
  function keptHeading(axes, resting) {
    for (const step of [1, 2]) {
      const axis2 = (resting + step) % 3;
      const x = axes[3 * axis2];
      const z = axes[3 * axis2 + 2];
      const length = Math.hypot(x, z);
      if (length > NO_HEADING) return { x: x / length, z: z / length, axis: axis2 };
    }
    return { x: 1, z: 0, axis: (resting + 1) % 3 };
  }
  function setEulerFromAxes(box, columns) {
    const m11 = columns[0], m12 = columns[3], m13 = columns[6];
    const m22 = columns[4], m23 = columns[7], m32 = columns[5], m33 = columns[8];
    box.ry = Math.asin(Math.max(-1, Math.min(1, m13)));
    if (Math.abs(m13) < 0.9999999) {
      box.rx = Math.atan2(-m23, m33);
      box.rz = Math.atan2(-m12, m11);
    } else {
      box.rx = Math.atan2(m32, m22);
      box.rz = 0;
    }
  }
  function layOnFace(box) {
    const axes = axesOf(box);
    const sizes = sizesOf(box);
    const resting = restingAxis(axes, sizes);
    const heading = keptHeading(axes, resting);
    const columns = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    columns[3 * resting + 1] = axes[3 * resting + 1] < 0 ? -1 : 1;
    columns[3 * heading.axis] = heading.x;
    columns[3 * heading.axis + 2] = heading.z;
    const third = 3 - resting - heading.axis;
    const [first, second] = (third + 1) % 3 === resting ? [resting, heading.axis] : [heading.axis, resting];
    const ax = columns[3 * first], ay = columns[3 * first + 1], az = columns[3 * first + 2];
    const bx = columns[3 * second], by = columns[3 * second + 1], bz = columns[3 * second + 2];
    columns[3 * third] = ay * bz - az * by;
    columns[3 * third + 1] = az * bx - ax * bz;
    columns[3 * third + 2] = ax * by - ay * bx;
    setEulerFromAxes(box, columns);
    return sizes[resting] * 0.5;
  }
  function snapToQuarterTurn(box, quarterTurn) {
    box.rx = Math.round(box.rx / quarterTurn) * quarterTurn;
    box.rz = Math.round(box.rz / quarterTurn) * quarterTurn;
  }
  function spinForTipSpeed(tipSpeed, sizes) {
    const reach = Math.hypot(sizes[0], sizes[1], sizes[2]) * 0.5;
    return reach > 0 ? tipSpeed / reach : 0;
  }
  function quaternionOf(box, out, offset) {
    const c1 = Math.cos(box.rx / 2), c2 = Math.cos(box.ry / 2), c3 = Math.cos(box.rz / 2);
    const s1 = Math.sin(box.rx / 2), s2 = Math.sin(box.ry / 2), s3 = Math.sin(box.rz / 2);
    out[offset] = s1 * c2 * c3 + c1 * s2 * s3;
    out[offset + 1] = c1 * s2 * c3 - s1 * c2 * s3;
    out[offset + 2] = c1 * c2 * s3 + s1 * s2 * c3;
    out[offset + 3] = c1 * c2 * c3 - s1 * s2 * s3;
  }
  var TURN = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  function setTurnFromQuaternion(box, x, y, z, w) {
    const x2 = x + x, y2 = y + y, z2 = z + z;
    const xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2, wx = w * x2, wy = w * y2, wz = w * z2;
    TURN[0] = 1 - (yy + zz);
    TURN[1] = xy + wz;
    TURN[2] = xz - wy;
    TURN[3] = xy - wz;
    TURN[4] = 1 - (xx + zz);
    TURN[5] = yz + wx;
    TURN[6] = xz + wy;
    TURN[7] = yz - wx;
    TURN[8] = 1 - (xx + yy);
    setEulerFromAxes(box, TURN);
  }
  var DEFAULT_SIDE = 0.2;
  var CHUNK_TIP_SPEED = 2.08;
  var LAB_SPIN = 12;
  var DEFAULT_COLOR = [85 / 255, 85 / 255, 85 / 255];
  function freezeFollowingGlow(chunk) {
    const glow = chunk.glow;
    chunk.glow = null;
    if (!glow || glow.follow !== chunk) return;
    glow.x = chunk.x + glow.fx;
    glow.y = chunk.y + glow.fy;
    glow.z = chunk.z + glow.fz;
    glow.fx = glow.fy = glow.fz = 0;
    glow.follow = null;
  }
  function createChunkPool(capacity, placeholder) {
    return new OrderedPool(
      capacity,
      () => ({
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: 0,
        ry: 0,
        rz: 0,
        ax: 0,
        ay: 0,
        az: 0,
        sx: DEFAULT_SIDE,
        sy: DEFAULT_SIDE,
        sz: DEFAULT_SIDE,
        color: DEFAULT_COLOR,
        plate: false,
        hot: false,
        rest: false,
        blood: false,
        splat: false,
        t: 0,
        trail: 0,
        glow: null,
        rng: placeholder,
        outColor: [0, 0, 0],
        source: void 0,
        restRule: "face"
      }),
      freezeFollowingGlow
    );
  }
  function firstResting(chunks) {
    const index = chunks.findIndex((chunk) => chunk.rest);
    return index >= 0 ? index : 0;
  }
  function spawnChunk(pool, random, init) {
    const chunk = pool.acquire(firstResting);
    chunk.x = init.x ?? 0;
    chunk.y = init.y ?? 0;
    chunk.z = init.z ?? 0;
    chunk.vx = init.vx ?? 0;
    chunk.vy = init.vy ?? 0;
    chunk.vz = init.vz ?? 0;
    chunk.rx = random.next() * 6;
    chunk.ry = random.next() * 6;
    chunk.rz = random.next() * 6;
    chunk.sx = init.sx ?? DEFAULT_SIDE;
    chunk.sy = init.sy ?? DEFAULT_SIDE;
    chunk.sz = init.sz ?? DEFAULT_SIDE;
    chunk.restRule = init.restRule ?? "face";
    if (chunk.restRule === "labQuarterTurn") {
      chunk.ax = random.between(-LAB_SPIN, LAB_SPIN);
      chunk.ay = random.between(-LAB_SPIN, LAB_SPIN);
      chunk.az = random.between(-LAB_SPIN, LAB_SPIN);
    } else {
      const spin = spinForTipSpeed(CHUNK_TIP_SPEED, [chunk.sx, chunk.sy, chunk.sz]);
      chunk.ax = random.between(-1, 1) * spin;
      chunk.ay = random.between(-1, 1) * spin;
      chunk.az = random.between(-1, 1) * spin;
    }
    chunk.color = init.color ?? DEFAULT_COLOR;
    chunk.plate = init.plate ?? false;
    chunk.hot = init.hot ?? false;
    chunk.rest = false;
    chunk.blood = init.blood ?? false;
    chunk.splat = false;
    chunk.t = 0;
    chunk.trail = 0;
    chunk.glow = null;
    chunk.rng = random;
    return chunk;
  }
  var HOT_COLOR = [1, 0.42, 0.1];
  var HOT_SECONDS = 1.6;
  var HOT_BLEND = 0.85;
  function colorOfChunk(chunk) {
    if (!chunk.hot || chunk.t >= HOT_SECONDS) {
      chunk.outColor[0] = chunk.color[0];
      chunk.outColor[1] = chunk.color[1];
      chunk.outColor[2] = chunk.color[2];
      return chunk.outColor;
    }
    const amount = Math.max(0, 1 - chunk.t / HOT_SECONDS) * HOT_BLEND;
    chunk.outColor[0] = chunk.color[0] + (HOT_COLOR[0] - chunk.color[0]) * amount;
    chunk.outColor[1] = chunk.color[1] + (HOT_COLOR[1] - chunk.color[1]) * amount;
    chunk.outColor[2] = chunk.color[2] + (HOT_COLOR[2] - chunk.color[2]) * amount;
    return chunk.outColor;
  }
  function createVec3(x = 0, y = 0, z = 0) {
    return { x, y, z };
  }
  function addScaled(target, direction, scale) {
    target.x += direction.x * scale;
    target.y += direction.y * scale;
    target.z += direction.z * scale;
    return target;
  }
  function normalize(target) {
    const length = Math.sqrt(target.x * target.x + target.y * target.y + target.z * target.z) || 1;
    const inverse = 1 / length;
    target.x *= inverse;
    target.y *= inverse;
    target.z *= inverse;
    return target;
  }
  function distanceBetween(ax, ay, az, bx, by, bz) {
    const dx = ax - bx;
    const dy = ay - by;
    const dz = az - bz;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }
  function lerp(from, to, amount) {
    return from + (to - from) * amount;
  }
  var DEFAULT_COLOR2 = [1, 0.6, 0.25];
  function createGlowPool(capacity) {
    return new OrderedPool(capacity, () => ({
      x: 0,
      y: 0,
      z: 0,
      s: 1,
      s1: null,
      i: 1,
      t: 0,
      life: 0.3,
      color: DEFAULT_COLOR2,
      curve: 2,
      flick: false,
      follow: null,
      fx: 0,
      fy: 0,
      fz: 0,
      outX: 0,
      outY: 0,
      outZ: 0,
      outSize: 0,
      outIntensity: 0,
      minAngle: 0,
      source: void 0
    }));
  }
  function spawnGlow(pool, init) {
    const glow = pool.acquire();
    glow.x = init.x ?? 0;
    glow.y = init.y ?? 0;
    glow.z = init.z ?? 0;
    glow.s = init.s ?? 1;
    glow.s1 = init.s1 ?? null;
    glow.i = init.i ?? 1;
    glow.t = 0;
    glow.life = init.life ?? 0.3;
    glow.color = init.color ?? DEFAULT_COLOR2;
    glow.curve = init.curve ?? 2;
    glow.flick = init.flick ?? false;
    glow.follow = init.follow ?? null;
    glow.fx = init.fx ?? 0;
    glow.fy = init.fy ?? 0;
    glow.fz = init.fz ?? 0;
    glow.minAngle = init.minAngle ?? 0;
    glow.source = init.source;
    return glow;
  }
  function ageOrKeep(glow, dt) {
    glow.t += dt;
    return glow.t < glow.life;
  }
  var FLICKER_RATE = 40;
  var FLICKER_SPREAD = 9;
  function updateGlows(pool, dt, camera2) {
    pool.compact(ageOrKeep, dt);
    for (const glow of pool.items) {
      const age = glow.t / glow.life;
      let x = glow.x;
      let y = glow.y;
      let z = glow.z;
      if (glow.follow) {
        x = glow.follow.x + glow.fx;
        y = glow.follow.y + glow.fy;
        z = glow.follow.z + glow.fz;
      }
      glow.outX = x;
      glow.outY = y;
      glow.outZ = z;
      glow.outSize = glow.s1 !== null ? lerp(glow.s, glow.s1, 1 - Math.pow(1 - age, 3)) : glow.s;
      if (glow.minAngle > 0 && camera2) glow.outSize = Math.max(glow.outSize, glow.minAngle * Math.hypot(x - camera2.x, y - camera2.y, z - camera2.z));
      const flicker = glow.flick ? 0.75 + 0.25 * Math.sin(glow.t * FLICKER_RATE + glow.s * FLICKER_SPREAD) : 1;
      glow.outIntensity = glow.i * Math.pow(1 - age, glow.curve) * flicker;
    }
  }
  var LEHMER_MULTIPLIER = 16807;
  var LEHMER_MODULUS = 2147483647;
  var HASH_MIX = 2654435761;
  function normalizeLehmerSeed(seed) {
    const whole = Math.floor(Math.abs(seed)) % (LEHMER_MODULUS - 1);
    return whole === 0 ? 1 : whole;
  }
  function lehmer(seed) {
    let state = normalizeLehmerSeed(seed);
    const next = () => {
      state = state * LEHMER_MULTIPLIER % LEHMER_MODULUS;
      return (state - 1) / (LEHMER_MODULUS - 1);
    };
    return {
      next,
      between: (min2, max2) => min2 + (max2 - min2) * next(),
      direction(out) {
        const up = next() * 2 - 1;
        const angle = next() * Math.PI * 2;
        const ring2 = Math.sqrt(1 - up * up);
        out.x = ring2 * Math.cos(angle);
        out.y = up;
        out.z = ring2 * Math.sin(angle);
        return out;
      },
      get state() {
        return state;
      }
    };
  }
  function mixEventSeed(eventSeed) {
    let mixed = Math.imul((eventSeed | 0) ^ HASH_MIX, 2246822507);
    mixed ^= mixed >>> 13;
    mixed = Math.imul(mixed, 3266489909);
    mixed ^= mixed >>> 16;
    return (mixed >>> 0) % (LEHMER_MODULUS - 1) + 1;
  }
  function streamFor(eventSeed) {
    return lehmer(mixEventSeed(eventSeed));
  }
  var BODIES_MIN_LIFE = 1;
  var BODIES_MIN_SIZE = 0.06;
  var meetsBodies = (life, size) => life >= BODIES_MIN_LIFE && size >= BODIES_MIN_SIZE;
  var MAX_PAD = 0.45;
  var SKIN = 5e-3;
  var Solids = class {
    constructor() {
      __publicField(this, "queries", /* @__PURE__ */ new Map());
      __publicField(this, "list", []);
      __publicField(this, "pass", 0);
      __publicField(this, "hit", { x: 0.5, y: 0.5, z: 0.5, nx: 0.5, ny: 0.5, nz: 0.5, d: 0.5 });
    }
    get empty() {
      return this.list.length === 0;
    }
    /** Declares or (with `null`) ends the solids `id` answers for. */
    set(id, query2) {
      if (query2) this.queries.set(id, query2);
      else this.queries.delete(id);
      this.list = [...this.queries.values()];
    }
    clear() {
      this.queries.clear();
      this.list = [];
    }
    /**
     * Stops a step that goes into a solid: `out` gets the nearest hit, put back the step's `pad` metres (at most `MAX_PAD`) off the surface (never behind where the step began) and
     * the surface's normal. Answers whether the step was stopped.
     */
    stop(move, out) {
      const dx = move.x1 - move.x0;
      const dy = move.y1 - move.y0;
      const dz = move.z1 - move.z0;
      const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (!(length > 0)) return false;
      let nearest = Infinity;
      const list = this.list;
      for (let index = 0; index < list.length; index++) {
        if (!list[index](move, this.hit, this.pass)) continue;
        const reached = ((this.hit.x - move.x0) * dx + (this.hit.y - move.y0) * dy + (this.hit.z - move.z0) * dz) / length;
        if (reached >= nearest) continue;
        nearest = reached;
        out.x = this.hit.x;
        out.y = this.hit.y;
        out.z = this.hit.z;
        out.nx = this.hit.nx;
        out.ny = this.hit.ny;
        out.nz = this.hit.nz;
      }
      if (nearest === Infinity) return false;
      const hitX2 = out.x;
      const hitY2 = out.y;
      const hitZ = out.z;
      out.d = out.nx * hitX2 + out.ny * hitY2 + out.nz * hitZ;
      const back = Math.min(Math.min(Math.max(move.pad, 0), MAX_PAD) + SKIN, Math.max(nearest, 0));
      out.x -= dx / length * back;
      out.y -= dy / length * back;
      out.z -= dz / length * back;
      const off = (out.x - hitX2) * out.nx + (out.y - hitY2) * out.ny + (out.z - hitZ) * out.nz;
      if (off < SKIN) {
        out.x += out.nx * (SKIN - off);
        out.y += out.ny * (SKIN - off);
        out.z += out.nz * (SKIN - off);
      }
      return true;
    }
  };
  var lastPass = 0;
  function ceilingAt(s, x) {
    const c = s.ceiling;
    if (!c) return s.hy;
    const t = Math.min(1, Math.max(0, (x + s.hx) / (2 * s.hx))) * (c.length - 1);
    const i = Math.min(c.length - 2, Math.floor(t));
    return c[i] + (c[i + 1] - c[i]) * (t - i);
  }
  var SKIN2 = 5e-3;
  function rotation(q) {
    const [x, y, z, w] = q ?? [0, 0, 0, 1];
    const n = Math.hypot(x, y, z, w) || 1;
    const qx = x / n;
    const qy = y / n;
    const qz = z / n;
    const qw = w / n;
    return new Float64Array([
      1 - 2 * (qy * qy + qz * qz),
      2 * (qx * qy - qz * qw),
      2 * (qx * qz + qy * qw),
      2 * (qx * qy + qz * qw),
      1 - 2 * (qx * qx + qz * qz),
      2 * (qy * qz - qx * qw),
      2 * (qx * qz - qy * qw),
      2 * (qy * qz + qx * qw),
      1 - 2 * (qx * qx + qy * qy)
    ]);
  }
  var Enclosures = class {
    constructor(seed = 20973) {
      __publicField(this, "spaces", /* @__PURE__ */ new Map());
      __publicField(this, "list", []);
      __publicField(this, "random");
      __publicField(this, "out", { x: 0.5, y: 0.5, z: 0.5, nx: 0.5, ny: 0.5, nz: 0.5, d: 0.5 });
      __publicField(this, "l0", new Float64Array(3));
      __publicField(this, "l1", new Float64Array(3));
      __publicField(this, "q", new Float64Array(3));
      __publicField(this, "wallLo", new Float64Array(3));
      __publicField(this, "wallHi", new Float64Array(3));
      __publicField(this, "lo", new Float64Array(3));
      __publicField(this, "hi", new Float64Array(3));
      __publicField(this, "plain", false);
      __publicField(this, "h", new Float64Array(3));
      __publicField(this, "move", { x0: 0, y0: 0, z0: 0, x1: 0, y1: 0, z1: 0, pad: 0, inner: -1, bodies: true });
      __publicField(this, "solids", new Solids());
      this.random = lehmer(seed);
    }
    get empty() {
      return this.list.length === 0 && this.solids.empty;
    }
    /** Declares or (with `null`) ends the host solids `id` answers for (a destruction world's walls): what is carried stops at them and passes only their holes. */
    solid(id, query2) {
      this.solids.set(id, query2);
    }
    /** The particles' update begins: the steps of it are one pass for the host's solids (see `VfxSolidQuery`). Numbers are never reused, across worlds too. */
    beginPass() {
      this.solids.pass = ++lastPass;
    }
    /** The update ended: a step asked outside one is a pass of its own. */
    endPass() {
      this.solids.pass = 0;
    }
    get size() {
      return this.list.length;
    }
    /** Declares, moves or (with `null`) ends the space `id`. */
    set(id, enclosure) {
      if (!enclosure) {
        if (this.spaces.delete(id)) this.list = [...this.spaces.values()];
        return;
      }
      const [hx, hy, hz] = enclosure.halfSize;
      const space = {
        cx: enclosure.center[0],
        cy: enclosure.center[1],
        cz: enclosure.center[2],
        hx: Math.abs(hx),
        hy: Math.abs(hy),
        hz: Math.abs(hz),
        r: rotation(enclosure.orientation),
        radius: Math.hypot(hx, hy, hz),
        openings: enclosure.openings ?? [],
        leak: Math.max(0, enclosure.leak ?? 0),
        // a roof no higher than the box, and never under its floor
        ceiling: enclosure.ceiling && enclosure.ceiling.length >= 2 && Math.abs(hx) > 0 ? Float64Array.from(enclosure.ceiling, (y) => Math.min(Math.abs(hy), Math.max(-Math.abs(hy), y))) : null
      };
      const old = this.spaces.get(id);
      this.spaces.set(id, space);
      const at3 = old ? this.list.indexOf(old) : -1;
      if (at3 >= 0) this.list[at3] = space;
      else this.list.push(space);
    }
    get(id) {
      const s = this.spaces.get(id);
      if (!s) return void 0;
      return { center: [s.cx, s.cy, s.cz], halfSize: [s.hx, s.hy, s.hz], openings: s.openings, leak: s.leak, ...s.ceiling ? { ceiling: [...s.ceiling] } : {} };
    }
    ids() {
      return [...this.spaces.keys()];
    }
    clear() {
      this.spaces.clear();
      this.list = [];
    }
    /** Whether a point is inside any space (on the inside of its walls). */
    inside(x, y, z) {
      for (const s of this.list) {
        this.toLocal(s, x, y, z, this.l0);
        if (Math.abs(this.l0[0]) <= s.hx && this.l0[1] >= -s.hy && this.l0[1] <= ceilingAt(s, this.l0[0]) && Math.abs(this.l0[2]) <= s.hz) return true;
      }
      return false;
    }
    toLocal(s, x, y, z, out) {
      const dx = x - s.cx;
      const dy = y - s.cy;
      const dz = z - s.cz;
      const r = s.r;
      out[0] = r[0] * dx + r[3] * dy + r[6] * dz;
      out[1] = r[1] * dx + r[4] * dy + r[7] * dz;
      out[2] = r[2] * dx + r[5] * dy + r[8] * dz;
    }
    /** Passes at `rate` per second. */
    chance(rate, dt) {
      return rate > 0 && dt > 0 && this.random.next() < 1 - Math.exp(-rate * dt);
    }
    /** The opening the wall point `q` (local) is in lets it through now. */
    through(s, q, dt) {
      this.plain = false;
      for (const o of s.openings) {
        if (Math.abs(q[0] - o.center[0]) > o.halfSize[0] || Math.abs(q[1] - o.center[1]) > o.halfSize[1] || Math.abs(q[2] - o.center[2]) > o.halfSize[2]) continue;
        if (o.rate === void 0) {
          this.plain = true;
          return true;
        }
        if (this.chance(o.rate, dt)) return true;
      }
      return this.chance(s.leak, dt);
    }
    confine(x0, y0, z0, x1, y1, z1, pad, dt, inner = -1) {
      const move = this.move;
      move.x0 = x0;
      move.y0 = y0;
      move.z0 = z0;
      move.x1 = x1;
      move.y1 = y1;
      move.z1 = z1;
      move.pad = pad;
      move.inner = inner;
      return this.confineMove(move, dt);
    }
    confineMove(move, dt) {
      if (this.confineSpaces(move, dt)) return true;
      return !this.solids.empty && this.solids.stop(move, this.out);
    }
    confineSpaces(move, dt) {
      const list = this.list;
      if (list.length === 0) return false;
      const { x0, y0, z0, x1, y1, z1 } = move;
      const p = Math.min(Math.max(0, move.pad), MAX_PAD);
      const inner = move.inner < 0 ? p : move.inner;
      const l0 = this.l0;
      const l1 = this.l1;
      const q = this.q;
      for (const s of list) {
        const reach = s.radius + p + 0.05;
        const dx = x1 - s.cx;
        const dy = y1 - s.cy;
        const dz = z1 - s.cz;
        if (dx * dx + dy * dy + dz * dz > reach * reach) {
          const ex = x0 - s.cx;
          const ey = y0 - s.cy;
          const ez = z0 - s.cz;
          if (ex * ex + ey * ey + ez * ez > reach * reach) continue;
        }
        this.toLocal(s, x0, y0, z0, l0);
        this.toLocal(s, x1, y1, z1, l1);
        const h = this.h;
        h[0] = s.hx;
        h[1] = s.hy;
        h[2] = s.hz;
        const top0 = ceilingAt(s, l0[0]);
        const top = ceilingAt(s, l1[0]);
        const in0 = Math.abs(l0[0]) <= s.hx && l0[1] >= -s.hy && l0[1] <= top0 && Math.abs(l0[2]) <= s.hz;
        let axis2 = 0;
        let sign = 1;
        let outward = false;
        let face = 0;
        if (in0) {
          const { wallLo, wallHi, lo, hi } = this;
          let pressing = false;
          for (let a = 0; a < 3; a++) {
            wallLo[a] = -h[a];
            wallHi[a] = a === 1 ? top : h[a];
            const off = Math.min(inner, (wallHi[a] - wallLo[a]) * 0.25);
            lo[a] = wallLo[a] + off;
            hi[a] = wallHi[a] - off;
            if (l1[a] > hi[a] || l1[a] < lo[a]) pressing = true;
          }
          if (!pressing) continue;
          let worst = -Infinity;
          let gated = false;
          for (let a = 0; a < 3; a++) {
            const over = Math.max(l1[a] - hi[a], lo[a] - l1[a]);
            q[a] = over > 0 ? l1[a] < lo[a] ? wallLo[a] : wallHi[a] : l1[a];
            if (over > worst) {
              worst = over;
              axis2 = a;
            }
          }
          sign = l1[axis2] < lo[axis2] ? -1 : 1;
          face = sign > 0 ? wallHi[axis2] : -wallLo[axis2];
          if (this.through(s, q, dt)) {
            if (this.plain) continue;
            gated = true;
            l1[axis2] = sign * (face + SKIN2);
          } else {
            for (let a = 0; a < 3; a++) l1[a] = Math.min(Math.min(hi[a], wallHi[a] - SKIN2), Math.max(Math.max(lo[a], wallLo[a] + SKIN2), l1[a]));
            sign = -sign;
          }
          outward = gated;
        } else {
          const padded0 = Math.abs(l0[0]) <= s.hx + p && l0[1] >= -s.hy - p && l0[1] <= top0 + p && Math.abs(l0[2]) <= s.hz + p;
          const bound = padded0 ? 0 : p;
          if (!(Math.abs(l1[0]) <= s.hx + bound && l1[1] >= -s.hy - bound && l1[1] <= top + bound && Math.abs(l1[2]) <= s.hz + bound)) continue;
          q[0] = Math.min(h[0], Math.max(-h[0], l1[0]));
          q[1] = Math.min(top, Math.max(-h[1], l1[1]));
          q[2] = Math.min(h[2], Math.max(-h[2], l1[2]));
          if (this.through(s, q, dt)) continue;
          let worst = -Infinity;
          for (let a = 0; a < 3; a++) {
            const over = a === 1 ? Math.max(l0[1] - (top0 + bound), -l0[1] - (h[1] + bound)) : Math.abs(l0[a]) - (h[a] + bound);
            if (over > worst) {
              worst = over;
              axis2 = a;
            }
          }
          sign = axis2 === 1 ? l0[1] - top0 >= -l0[1] - h[1] ? 1 : -1 : l0[axis2] < 0 ? -1 : 1;
          face = axis2 === 1 && sign > 0 ? top : h[axis2];
          l1[axis2] = sign * (face + bound + SKIN2);
        }
        const r = s.r;
        const out = this.out;
        out.x = s.cx + r[0] * l1[0] + r[1] * l1[1] + r[2] * l1[2];
        out.y = s.cy + r[3] * l1[0] + r[4] * l1[1] + r[5] * l1[2];
        out.z = s.cz + r[6] * l1[0] + r[7] * l1[1] + r[8] * l1[2];
        out.nx = r[axis2] * sign;
        out.ny = r[3 + axis2] * sign;
        out.nz = r[6 + axis2] * sign;
        out.d = out.nx * s.cx + out.ny * s.cy + out.nz * s.cz + (in0 && !outward ? -face : face);
        return true;
      }
      return false;
    }
  };
  function slideInto(out, velocity) {
    const into = velocity.vx * out.nx + velocity.vy * out.ny + velocity.vz * out.nz;
    if (into >= 0) return;
    velocity.vx -= into * out.nx;
    velocity.vy -= into * out.ny;
    velocity.vz -= into * out.nz;
  }
  function slideAlong(out, vx2, vy2, vz2) {
    const into = vx2 * out.nx + vy2 * out.ny + vz2 * out.nz;
    if (into >= 0) return [vx2, vy2, vz2];
    return [vx2 - into * out.nx, vy2 - into * out.ny, vz2 - into * out.nz];
  }
  var PUFF_CUTS = 3;
  var PUFF_REACH = 1.28;
  var PROBES = [Float64Array.of(1, 0, 0), Float64Array.of(-1, 0, 0), Float64Array.of(0, 0, 1), Float64Array.of(0, 0, -1), Float64Array.of(0, 1, 0)];
  var PROBES_PER_SECOND = 60;
  var FRAMES_PER_PROBE = 3;
  var GROUND_FACING = 0.7;
  var SAME_WALL = 0.9;
  var PROBE = { x0: 0.5, y0: 0.5, z0: 0.5, x1: 0.5, y1: 0.5, z1: 0.5, pad: 0.5, inner: -0.5, bodies: true };
  var KeptCut = class {
    constructor() {
      __publicField(this, "on", false);
      __publicField(this, "nx", 0.5);
      __publicField(this, "ny", 0.5);
      __publicField(this, "nz", 0.5);
      __publicField(this, "d", 0.5);
    }
  };
  function createCut() {
    return new KeptCut();
  }
  function clearCuts(puff3) {
    for (let i = 0; i < PUFF_CUTS; i++) puff3.cuts[i].on = false;
  }
  var WAY = new Float64Array(3);
  var PASSED = 0.02;
  function probe(confiner, puff3, way) {
    const reach = puff3.size * (puff3.reachOfSize ?? PUFF_REACH);
    if (!(reach > 0)) return false;
    PROBE.x0 = puff3.x;
    PROBE.y0 = puff3.y;
    PROBE.z0 = puff3.z;
    PROBE.x1 = puff3.x + way[0] * reach;
    PROBE.y1 = puff3.y + way[1] * reach;
    PROBE.z1 = puff3.z + way[2] * reach;
    PROBE.pad = 0;
    PROBE.bodies = puff3.bodies !== false;
    return confiner.confineMove(PROBE, 0) && confiner.out.ny <= GROUND_FACING;
  }
  function probeAgain(confiner, puff3, way) {
    const reach = puff3.size * (puff3.reachOfSize ?? PUFF_REACH);
    if (!(reach > 0)) return false;
    PROBE.x0 = puff3.x - way[0] * PASSED;
    PROBE.y0 = puff3.y - way[1] * PASSED;
    PROBE.z0 = puff3.z - way[2] * PASSED;
    PROBE.x1 = puff3.x + way[0] * reach;
    PROBE.y1 = puff3.y + way[1] * reach;
    PROBE.z1 = puff3.z + way[2] * reach;
    PROBE.pad = 0;
    PROBE.bodies = puff3.bodies !== false;
    return confiner.confineMove(PROBE, 0) && confiner.out.ny <= GROUND_FACING;
  }
  var isFartherFrom = (puff3, a, b) => a.nx * puff3.x + a.ny * puff3.y + a.nz * puff3.z - a.d > b.nx * puff3.x + b.ny * puff3.y + b.nz * puff3.z - b.d;
  var isBehind = (puff3, face) => face.nx * puff3.x + face.ny * puff3.y + face.nz * puff3.z < face.d - PASSED;
  var sameWall = (cut, face) => cut.on && cut.nx * face.nx + cut.ny * face.ny + cut.nz * face.nz > SAME_WALL;
  function cutFor(puff3, face) {
    const cuts = puff3.cuts;
    for (let i = 0; i < PUFF_CUTS; i++) if (sameWall(cuts[i], face)) return cuts[i];
    for (let i = 0; i < PUFF_CUTS; i++) if (!cuts[i].on) return cuts[i];
    let farthest = cuts[0];
    for (let i = 1; i < PUFF_CUTS; i++) if (isFartherFrom(puff3, cuts[i], farthest)) farthest = cuts[i];
    return isFartherFrom(puff3, farthest, face) ? farthest : void 0;
  }
  function cutAtFace(puff3, face) {
    if (face.ny > GROUND_FACING) return;
    const cut = cutFor(puff3, face);
    if (!cut) return;
    cut.on = true;
    cut.nx = face.nx;
    cut.ny = face.ny;
    cut.nz = face.nz;
    cut.d = face.d;
  }
  function cutFrom(puff3, out) {
    cutAtFace(puff3, out);
  }
  function cutAt(confiner, puff3, way) {
    if (!probe(confiner, puff3, way)) return false;
    cutAtFace(puff3, confiner.out);
    return true;
  }
  function backward(puff3) {
    const speed = Math.sqrt(puff3.vx * puff3.vx + puff3.vy * puff3.vy + puff3.vz * puff3.vz);
    if (!(speed > 0)) return null;
    WAY[0] = -puff3.vx / speed;
    WAY[1] = -puff3.vy / speed;
    WAY[2] = -puff3.vz / speed;
    return WAY;
  }
  function along(cut, sign) {
    WAY[0] = sign * cut.nx;
    WAY[1] = sign * cut.ny;
    WAY[2] = sign * cut.nz;
    return WAY;
  }
  function dropPassed(confiner, puff3) {
    for (let i = 0; i < PUFF_CUTS; i++) {
      const cut = puff3.cuts[i];
      if (!cut.on || !isBehind(puff3, cut)) continue;
      cut.on = false;
      const nx = cut.nx;
      const ny = cut.ny;
      const nz = cut.nz;
      cutAt(confiner, puff3, along(cut, 1));
      WAY[0] = -nx;
      WAY[1] = -ny;
      WAY[2] = -nz;
      cutAt(confiner, puff3, WAY);
    }
  }
  function keep(confiner, puff3, cut) {
    if (!cut.on) return;
    if (!probeAgain(confiner, puff3, along(cut, -1))) {
      cut.on = false;
      return;
    }
    cut.d = confiner.out.d;
  }
  function lookForWalls(confiner, puff3) {
    dropPassed(confiner, puff3);
    const turn = Math.round(puff3.t * PROBES_PER_SECOND);
    if (turn <= 1) {
      const back = backward(puff3);
      if (back) cutAt(confiner, puff3, back);
      for (let i = 0; i < PROBES.length; i++) cutAt(confiner, puff3, PROBES[i]);
      return;
    }
    if (turn % FRAMES_PER_PROBE !== 0) return;
    const slot = (turn / FRAMES_PER_PROBE | 0) % (PROBES.length + PUFF_CUTS + 1);
    if (slot < PUFF_CUTS) keep(confiner, puff3, puff3.cuts[slot]);
    else if (slot === PUFF_CUTS) {
      const back = backward(puff3);
      if (back) cutAt(confiner, puff3, back);
    } else cutAt(confiner, puff3, PROBES[slot - PUFF_CUTS - 1]);
  }
  var FLOOR_FRACTION = 0.4;
  var FLOOR_BOUNCE = -0.2;
  var ARRIVAL_FRAME = 30;
  var ARRIVAL_BASE = 0.3;
  var GROWTH_CAP_SECONDS = 3.5;
  var CARRIED_KINDS = [true, true, false, true, false];
  var PAD_OF_SIZE = 0.35;
  var MOVE = { x0: 0, y0: 0, z0: 0, x1: 0, y1: 0, z1: 0, pad: 0, inner: 0, bodies: true };
  function createPuffPool(capacity) {
    const placeholder = { next: () => 0, between: (min2) => min2, direction: (out) => out, state: 0 };
    return new OrderedPool(capacity, () => ({
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      s0: 0.2,
      s1: 1,
      sg: 0.1,
      gk: 6,
      life: 3,
      t: 0,
      h0: 0,
      hl: 0.4,
      drag: 3,
      buoy: 0.5,
      grav: 0,
      kind: 0,
      seed: 0,
      wind: 1,
      color: SMOKE_COLORS.grey,
      ring: null,
      ph: 0,
      th: 0,
      rng: placeholder,
      age: 0,
      heat: 0,
      size: 0,
      source: void 0,
      cuts: [createCut(), createCut(), createCut()],
      bodies: true
    }));
  }
  function spawnPuff(pool, random, init) {
    const puff3 = pool.acquire();
    puff3.x = init.x ?? 0;
    puff3.y = init.y ?? 0;
    puff3.z = init.z ?? 0;
    puff3.vx = init.vx ?? 0;
    puff3.vy = init.vy ?? 0;
    puff3.vz = init.vz ?? 0;
    puff3.s0 = init.s0 ?? 0.2;
    puff3.s1 = init.s1 ?? 1;
    puff3.sg = init.sg ?? 0.1;
    puff3.gk = init.gk ?? 6;
    puff3.life = init.life ?? 3;
    puff3.t = 0;
    puff3.h0 = init.h0 ?? 0;
    puff3.hl = init.hl ?? 0.4;
    puff3.drag = init.drag ?? 3;
    puff3.buoy = init.buoy ?? 0.5;
    puff3.grav = init.grav ?? 0;
    puff3.kind = init.kind ?? 0;
    puff3.seed = random.next();
    puff3.wind = init.wind ?? 1;
    puff3.color = init.color ?? SMOKE_COLORS.grey;
    puff3.ring = init.ring ?? null;
    puff3.ph = init.ph ?? 0;
    puff3.th = init.th ?? 0;
    puff3.rng = random;
    puff3.age = 0;
    puff3.heat = 0;
    puff3.size = 0;
    puff3.source = init.source;
    puff3.bodies = meetsBodies(puff3.life, Math.max(puff3.s0, puff3.s1));
    clearCuts(puff3);
    return puff3;
  }
  function ageOrKeep2(puff3, dt) {
    puff3.t += dt;
    return puff3.t < puff3.life;
  }
  function moveOnRing(puff3, ring2, wind) {
    const ringTime = ring2.t;
    const centerY = ring2.y0 + ring2.rise * (1 - Math.exp(-ringTime * ring2.rk));
    const majorRadius = ring2.R0 + (ring2.R1 - ring2.R0) * (1 - Math.exp(-ringTime * 1.6));
    const theta = puff3.th + ringTime * ring2.roll;
    const minorRadius = ring2.r * (0.8 + 0.4 * Math.min(1, ringTime));
    const radius = majorRadius + minorRadius * Math.cos(theta);
    puff3.x = ring2.x + Math.cos(puff3.ph) * radius + wind.x * ringTime * 0.6;
    puff3.z = ring2.z + Math.sin(puff3.ph) * radius + wind.z * ringTime * 0.6;
    puff3.y = centerY + minorRadius * Math.sin(theta);
  }
  function moveFree(puff3, dt, wind) {
    const age = puff3.age;
    const heat = puff3.heat;
    const damping = Math.exp(-puff3.drag * dt);
    puff3.vx *= damping;
    puff3.vy *= damping;
    puff3.vz *= damping;
    puff3.vy += (puff3.buoy * (heat > 0 ? 1.6 : 1) - puff3.grav) * dt;
    puff3.x += (puff3.vx + wind.x * puff3.wind * age) * dt;
    puff3.y += puff3.vy * dt;
    puff3.z += (puff3.vz + wind.z * puff3.wind * age) * dt;
    if (puff3.y < puff3.s0 * FLOOR_FRACTION) {
      puff3.y = puff3.s0 * FLOOR_FRACTION;
      if (puff3.vy < 0) puff3.vy *= FLOOR_BOUNCE;
    }
  }
  function confine(confiner, puff3, dt) {
    MOVE.x1 = puff3.x;
    MOVE.y1 = puff3.y;
    MOVE.z1 = puff3.z;
    MOVE.pad = puff3.size * PAD_OF_SIZE;
    MOVE.inner = puff3.size * 0.5;
    MOVE.bodies = puff3.bodies;
    return confiner.confineMove(MOVE, dt);
  }
  function updatePuffs(pool, dt, wind, confiner) {
    pool.compact(ageOrKeep2, dt);
    const confining = confiner !== void 0 && !confiner.empty;
    for (const puff3 of pool.items) {
      puff3.age = puff3.t / puff3.life;
      puff3.heat = puff3.h0 > 0 ? puff3.h0 * Math.pow(Math.max(0, 1 - puff3.t / puff3.hl), 1.25) : 0;
      MOVE.x0 = puff3.x;
      MOVE.y0 = puff3.y;
      MOVE.z0 = puff3.z;
      if (puff3.ring) moveOnRing(puff3, puff3.ring, wind);
      else moveFree(puff3, dt, wind);
      const carried = confining && CARRIED_KINDS[puff3.kind];
      if (carried && confine(confiner, puff3, dt)) {
        const out = confiner.out;
        puff3.x = out.x;
        puff3.y = out.y;
        puff3.z = out.z;
        slideInto(out, puff3);
        cutFrom(puff3, out);
      }
      const size = puff3.s0 + (puff3.s1 - puff3.s0) * (1 - Math.exp(-puff3.t * puff3.gk)) + puff3.sg * Math.min(puff3.t, GROWTH_CAP_SECONDS);
      puff3.size = size * Math.min(1, puff3.t * ARRIVAL_FRAME + ARRIVAL_BASE);
      if (carried) lookForWalls(confiner, puff3);
      else clearCuts(puff3);
    }
  }
  var GROUND_LIFT = 0.02;
  var BOUNCE_SLIDE = 0.55;
  function createSparkPool(capacity) {
    return new OrderedPool(capacity, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, life: 0.8, w: 0.04, st: 0.035, kind: 0, drag: 0.6, g: 9.8, bounce: 0.35, age: 0, source: void 0 }));
  }
  function spawnSpark(pool, init) {
    const spark = pool.acquire();
    spark.x = init.x ?? 0;
    spark.y = init.y ?? 0;
    spark.z = init.z ?? 0;
    spark.vx = init.vx ?? 0;
    spark.vy = init.vy ?? 0;
    spark.vz = init.vz ?? 0;
    spark.t = 0;
    spark.life = init.life ?? 0.8;
    spark.w = init.w ?? 0.04;
    spark.st = init.st ?? 0.035;
    spark.kind = init.kind ?? 0;
    spark.drag = init.drag ?? 0.6;
    spark.g = init.g ?? 9.8;
    spark.bounce = init.bounce ?? 0.35;
    spark.age = 0;
    spark.source = init.source;
    return spark;
  }
  function ageOrKeep3(spark, dt) {
    spark.t += dt;
    return spark.t < spark.life;
  }
  function updateSparks(pool, step) {
    pool.compact(ageOrKeep3, step.dt);
    for (const spark of pool.items) {
      const damping = Math.exp(-spark.drag * step.dt);
      spark.vx *= damping;
      spark.vy *= damping;
      spark.vz *= damping;
      spark.vy -= spark.g * step.dt;
      spark.x += spark.vx * step.dt;
      spark.y += spark.vy * step.dt;
      spark.z += spark.vz * step.dt;
      const floor2 = step.groundAt(spark.x, spark.z) + GROUND_LIFT;
      if (spark.y < floor2) {
        spark.y = floor2;
        if (spark.vy < 0) {
          spark.vy *= -spark.bounce;
          spark.vx *= BOUNCE_SLIDE;
          spark.vz *= BOUNCE_SLIDE;
        }
      }
      spark.age = spark.t / spark.life;
    }
  }
  var HOT_GLOW_COLOR = [1, 0.45, 0.12];
  function addPuff(core, random, init) {
    core.spawned.puffs++;
    const puff3 = spawnPuff(core.puffs, random, init);
    puff3.source = init.source ?? core.source;
    core.trace?.puff?.(puff3);
    return puff3;
  }
  function addSpark(core, init) {
    core.spawned.sparks++;
    const spark = spawnSpark(core.sparks, init);
    spark.source = init.source ?? core.source;
    core.trace?.spark?.(spark);
    return spark;
  }
  function addGlow(core, init) {
    const glow = spawnGlow(core.glows, init);
    glow.source = init.source ?? core.source;
    core.trace?.glow?.(glow);
    return glow;
  }
  function addChunk(core, random, init) {
    const chunk = spawnChunk(core.chunks, random, { ...init, restRule: core.debrisRest });
    chunk.source = core.source;
    core.spawned.chunks++;
    if (chunk.hot && core.layers.shrapnel) {
      chunk.glow = addGlow(core, { follow: chunk, s: 0.35 + chunk.sx, i: 2.2, life: random.between(1, 2.2), color: HOT_GLOW_COLOR, curve: 1.5 });
    }
    core.trace?.chunk?.(chunk);
    return chunk;
  }
  function createFirePool(capacity, placeholder) {
    return new OrderedPool(capacity, () => ({
      x: 0,
      y: 0,
      z: 0,
      r: 0.6,
      h: 0,
      r0: 0.6,
      grow: 0,
      life: 6,
      t: 0,
      rate: 22,
      acc: 0,
      smoke: 0.6,
      smokeAcc: 0,
      smokeScale: 1,
      smokeHeat: 0.25,
      fade: 1,
      follow: null,
      fx: 0,
      fy: 0,
      fz: 0,
      color: SMOKE_COLORS.black,
      rng: placeholder,
      handle: 0,
      source: void 0,
      lasting: true,
      glow: 1
    }));
  }
  function spawnFire(pool, random, init, handle) {
    const fire = pool.acquire();
    fire.x = init.x ?? 0;
    fire.y = init.y ?? 0;
    fire.z = init.z ?? 0;
    fire.r = init.r ?? 0.6;
    fire.h = init.h ?? 0;
    fire.r0 = init.startRadius ?? fire.r;
    fire.grow = init.grow ?? 0;
    fire.life = init.life ?? 6;
    fire.t = 0;
    fire.rate = init.rate ?? 22;
    fire.acc = 0;
    fire.smoke = init.smoke ?? 0.6;
    fire.smokeAcc = 0;
    fire.smokeScale = init.smokeScale ?? 1;
    fire.smokeHeat = init.smokeHeat ?? 0.25;
    fire.fade = 1;
    fire.follow = init.follow ?? null;
    fire.fx = init.fx ?? 0;
    fire.fy = init.fy ?? 0;
    fire.fz = init.fz ?? 0;
    fire.color = init.color ?? SMOKE_COLORS.black;
    fire.rng = random;
    fire.handle = handle;
    fire.source = init.source;
    fire.lasting = init.lasting ?? true;
    fire.glow = 1;
    return fire;
  }
  function addFire(core, random, init, handle) {
    const fire = spawnFire(core.fires, random, init, handle);
    core.trace?.fire?.(fire);
    return fire;
  }
  var LASTING_FIRE_FULL_RADIUS = 0.6;
  var FLAMES_PER_HEIGHT = 1.5;
  var SMOKE_PER_HEIGHT = 2;
  var SMOKE_RISE_ABOVE_FIRE = 0.6;
  var SMOKE_RISE_PER_RADIUS = 0.3;
  var FLAME_BIRTH_RISE = 0.05;
  var FLAME_BUOYANCY = 3.2;
  var EMBER_BIRTH_RISE = 0.4;
  var FLAME_BIRTH_SIZE = 0.1;
  var FLAME_SHRINK = -0.08;
  var FLAME_WIND = 0.4;
  var SMALL_FLAME_MAX_DENSITY = 8;
  var COOLED_FLAME_COLOR = [0.3, 0.08, 0.03];
  function smokeRiseOf(radius) {
    return (SMOKE_RISE_ABOVE_FIRE + radius * SMOKE_RISE_PER_RADIUS) * Math.min(1, Math.max(0, radius) / LASTING_FIRE_FULL_RADIUS);
  }
  function positionOf(follow) {
    return "position" in follow ? follow.position : follow;
  }
  var heightOf = (fire) => fire.h > 0 ? fire.rng.next() * fire.h : 0;
  var isBody = (follow) => "radius" in follow && "height" in follow;
  var FLAME = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s0: 0.1, s1: 0, sg: -0.08, life: 0, h0: 0, hl: 0, drag: 1.5, buoy: 3.2, color: SMOKE_COLORS.black, kind: 0, wind: FLAME_WIND, source: void 0 };
  var SMOKE = { x: 0, y: 0, z: 0, vy: 0, s0: 0, s1: 0, sg: 0, life: 0, h0: 0, hl: 0, drag: 0.6, buoy: 0.55, color: SMOKE_COLORS.black, kind: 0, source: void 0 };
  function glowOf(fire, radius) {
    return fire.lasting ? Math.min(1, Math.max(0, radius) / LASTING_FIRE_FULL_RADIUS) : 1;
  }
  function flameDensityOf(fire) {
    return fire.glow > 0 ? Math.min(SMALL_FLAME_MAX_DENSITY, 1 / fire.glow) : 1;
  }
  function emitFlames(core, fire, radius, dt) {
    const random = fire.rng;
    fire.acc += dt * fire.rate * (0.5 + radius * 0.9) * (1 + fire.h * FLAMES_PER_HEIGHT) * fire.fade * core.clock.lod * flameDensityOf(fire);
    while (fire.acc >= 1) {
      fire.acc -= 1;
      const angle = random.next() * Math.PI * 2;
      const distance = Math.sqrt(random.next()) * radius;
      FLAME.x = fire.x + Math.cos(angle) * distance;
      FLAME.y = fire.y + FLAME_BIRTH_RISE * fire.glow + heightOf(fire);
      FLAME.z = fire.z + Math.sin(angle) * distance;
      FLAME.vx = random.between(-0.2, 0.2) * fire.glow;
      FLAME.vy = random.between(0.6, 1.4) * fire.glow;
      FLAME.vz = random.between(-0.2, 0.2) * fire.glow;
      FLAME.buoy = FLAME_BUOYANCY * fire.glow;
      FLAME.wind = FLAME_WIND * fire.glow;
      FLAME.s0 = FLAME_BIRTH_SIZE * fire.glow;
      FLAME.sg = FLAME_SHRINK * fire.glow;
      FLAME.s1 = random.between(0.28, 0.46) * (0.8 + Math.min(radius, 3) * 0.22) * fire.glow;
      FLAME.life = random.between(0.45, 0.85);
      FLAME.h0 = random.between(1, 1.25);
      FLAME.hl = random.between(0.35, 0.6);
      FLAME.color = fire.smoke > 0 ? fire.color : COOLED_FLAME_COLOR;
      FLAME.source = fire.source;
      addPuff(core, random, FLAME);
    }
  }
  function emitSmoke(core, fire, radius, dt) {
    const random = fire.rng;
    fire.smokeAcc += dt * fire.smoke * (1 + radius * 0.8) * (1 + fire.h * SMOKE_PER_HEIGHT) * fire.fade * core.clock.lod;
    while (fire.smokeAcc >= 1 && core.layers.smoke) {
      fire.smokeAcc -= 1;
      SMOKE.x = fire.x + random.between(-radius, radius) * 0.5;
      SMOKE.y = fire.y + fire.h + (fire.lasting ? smokeRiseOf(radius) : SMOKE_RISE_ABOVE_FIRE + radius * SMOKE_RISE_PER_RADIUS);
      SMOKE.z = fire.z + random.between(-radius, radius) * 0.5;
      SMOKE.vy = random.between(0.8, 1.5);
      SMOKE.s0 = 0.25 * fire.smokeScale * fire.glow;
      SMOKE.s1 = (0.6 + Math.min(radius, 2) * 0.3) * fire.smokeScale * fire.glow;
      SMOKE.sg = 0.3 * fire.smokeScale;
      SMOKE.life = random.between(4, 6.5);
      SMOKE.h0 = fire.smokeHeat;
      SMOKE.hl = fire.smokeHeat;
      SMOKE.color = fire.color;
      SMOKE.source = fire.source;
      addPuff(core, random, SMOKE);
    }
  }
  function emitEmber(core, fire, radius, dt) {
    const random = fire.rng;
    if (fire.rate <= 0 || !(random.next() < dt * 6 * fire.fade && core.layers.shrapnel)) return;
    addSpark(core, {
      x: fire.x + random.between(-radius, radius) * 0.6,
      y: fire.y + EMBER_BIRTH_RISE * fire.glow + heightOf(fire),
      z: fire.z + random.between(-radius, radius) * 0.6,
      vx: random.between(-0.4, 0.4) * fire.glow,
      vy: random.between(1.5, 3.2) * fire.glow,
      vz: random.between(-0.4, 0.4) * fire.glow,
      life: random.between(0.8, 1.6),
      w: 0.025,
      st: 0.02,
      kind: 4,
      g: -0.6,
      drag: 1.2,
      source: fire.source
    });
  }
  function updateFires(core, dt) {
    const pool = core.fires;
    for (let index = pool.items.length - 1; index >= 0; index--) {
      const fire = pool.items[index];
      fire.t += dt;
      if (fire.follow) {
        const point = positionOf(fire.follow);
        fire.x = point.x + fire.fx;
        fire.y = point.y + fire.fy;
        fire.z = point.z + fire.fz;
        if (isBody(fire.follow)) {
          fire.r = fire.follow.radius;
          fire.h = fire.follow.height;
        }
      }
      const radius = fire.grow ? lerp(fire.r0, fire.r, Math.min(1, fire.t / fire.grow)) : fire.r;
      fire.glow = glowOf(fire, radius);
      fire.fade = fire.t < fire.life - 1.5 ? Math.min(1, fire.t * 3) : Math.max(0, (fire.life - fire.t) / 1.5);
      if (fire.t >= fire.life) {
        pool.removeAt(index);
        continue;
      }
      if (!core.layers.fire) continue;
      emitFlames(core, fire, radius, dt);
      emitSmoke(core, fire, radius, dt);
      emitEmber(core, fire, radius, dt);
    }
  }
  var PUFFS_PER_DOUBLING = 160;
  var TRAIL_DEFAULTS = { spacing: 0.25, radius: 0.06, growTo: 6, life: 3.2, heat: 0.55 };
  function createTrailPool(capacity, placeholder) {
    return new OrderedPool(capacity, () => ({
      x: 0,
      y: 0,
      z: 0,
      started: false,
      spacing: TRAIL_DEFAULTS.spacing,
      walked: 0,
      laid: 0,
      radius: TRAIL_DEFAULTS.radius,
      growTo: TRAIL_DEFAULTS.growTo,
      life: TRAIL_DEFAULTS.life,
      heat: TRAIL_DEFAULTS.heat,
      color: SMOKE_COLORS.white,
      follow: null,
      rng: placeholder,
      handle: 0,
      source: void 0
    }));
  }
  function addTrail(core, random, init, handle) {
    const trail = core.trails.acquire();
    trail.started = false;
    trail.walked = 0;
    trail.laid = 0;
    trail.spacing = Math.max(0.02, init.spacing ?? TRAIL_DEFAULTS.spacing);
    trail.radius = init.radius ?? TRAIL_DEFAULTS.radius;
    trail.growTo = init.growTo ?? TRAIL_DEFAULTS.growTo;
    trail.life = init.life ?? TRAIL_DEFAULTS.life;
    trail.heat = init.heat ?? TRAIL_DEFAULTS.heat;
    trail.color = init.color ?? SMOKE_COLORS.white;
    trail.follow = init.follow;
    trail.rng = random;
    trail.handle = handle;
    trail.source = init.source;
    return trail;
  }
  var spacingOf = (trail) => trail.spacing * 2 ** Math.floor(trail.laid / PUFFS_PER_DOUBLING);
  function layPuff(core, trail, x, y, z) {
    trail.laid++;
    if (!core.layers.smoke) return;
    const random = trail.rng;
    const radius = trail.radius * (spacingOf(trail) / trail.spacing);
    const spread = radius * 0.4;
    addPuff(core, random, {
      x: x + random.between(-spread, spread),
      y: y + random.between(-spread, spread),
      z: z + random.between(-spread, spread),
      vx: random.between(-0.15, 0.15),
      vy: random.between(0.1, 0.35),
      vz: random.between(-0.15, 0.15),
      s0: radius,
      s1: radius * trail.growTo * random.between(0.8, 1.2),
      sg: radius * 2,
      life: trail.life * random.between(0.75, 1.25),
      h0: trail.heat,
      hl: trail.heat * 0.3,
      drag: 1.2,
      buoy: 0.25,
      color: trail.color,
      kind: 0,
      wind: 0.6,
      source: trail.source
    });
  }
  function updateTrails(core) {
    const pool = core.trails;
    for (let index = pool.items.length - 1; index >= 0; index--) {
      const trail = pool.items[index];
      const point = trail.follow?.() ?? null;
      if (!point) {
        pool.removeAt(index);
        continue;
      }
      const [x, y, z] = point;
      if (!trail.started) {
        trail.started = true;
        trail.x = x;
        trail.y = y;
        trail.z = z;
        layPuff(core, trail, x, y, z);
        continue;
      }
      const dx = x - trail.x;
      const dy = y - trail.y;
      const dz = z - trail.z;
      const length = Math.hypot(dx, dy, dz);
      if (length <= 0) continue;
      let last = -trail.walked;
      for (let along2 = spacingOf(trail) - trail.walked; along2 <= length; along2 = last + spacingOf(trail)) {
        layPuff(core, trail, trail.x + dx * along2 / length, trail.y + dy * along2 / length, trail.z + dz * along2 / length);
        last = along2;
      }
      trail.walked = length - last;
      trail.x = x;
      trail.y = y;
      trail.z = z;
    }
  }
  var TRACER_DEFAULTS = { life: 3, radius: 0.3, intensity: 3, minAngle: 0.01, light: 4, reach: 12, color: 16734756 };
  function addTracer(core, lights, init, handle) {
    const start = init.follow() ?? [0, 0, 0];
    const point = { x: start[0], y: start[1], z: start[2] };
    const life = init.life ?? TRACER_DEFAULTS.life;
    const color = init.color ?? TRACER_DEFAULTS.color;
    const glow = addGlow(core, { follow: point, s: init.radius ?? TRACER_DEFAULTS.radius, i: init.intensity ?? TRACER_DEFAULTS.intensity, life, color: hexToRgb(color), curve: 0, minAngle: TRACER_DEFAULTS.minAngle });
    const carrier = { origin: [point.x, point.y, point.z], orientation: void 0 };
    const light = lights.flash(carrier.origin, color, TRACER_DEFAULTS.light, life, TRACER_DEFAULTS.reach, true, true);
    if (light) light.carried = { carrier, local: [0, 0, 0] };
    return { handle, follow: init.follow, point, glow, carrier, light };
  }
  function endTracer(tracer) {
    if (tracer.glow.follow === tracer.point) tracer.glow.life = tracer.glow.t;
    if (tracer.light?.carried?.carrier === tracer.carrier) tracer.light.intensity = 0;
  }
  function updateTracers(tracers) {
    for (let index = tracers.length - 1; index >= 0; index--) {
      const tracer = tracers[index];
      const at3 = tracer.glow.follow === tracer.point && tracer.glow.t < tracer.glow.life ? tracer.follow() : null;
      if (!at3) {
        endTracer(tracer);
        tracers.splice(index, 1);
        continue;
      }
      tracer.point.x = at3[0];
      tracer.point.y = at3[1];
      tracer.point.z = at3[2];
      tracer.carrier.origin = [at3[0], at3[1], at3[2]];
    }
  }
  var call = (name) => (...args) => ({ $: name, a: args });
  var rnd = call("rnd");
  var rand = call("rand");
  var add = call("add");
  var concat = call("concat");
  var sub = call("sub");
  var mul = call("mul");
  var div = call("div");
  var mod = call("mod");
  var neg = call("neg");
  var abs = call("abs");
  var sqrt = call("sqrt");
  var exp = call("exp");
  var sin = call("sin");
  var cos = call("cos");
  var atan2 = call("atan2");
  var min = call("min");
  var max = call("max");
  var floor = call("floor");
  var ceil = call("ceil");
  var round = call("round");
  var clamp = call("clamp");
  var lerp2 = call("lerp");
  var ease = call("ease");
  var lt = call("lt");
  var gt = call("gt");
  var le = call("le");
  var ge = call("ge");
  var eq = call("eq");
  var ne = call("ne");
  var not = call("not");
  var and = call("and");
  var or = call("or");
  var ite = call("ite");
  var vadd = call("vadd");
  var vsub = call("vsub");
  var vscale = call("vscale");
  var vnorm = call("vnorm");
  var vneg = call("vneg");
  var vlerp = call("vlerp");
  var vx = call("vx");
  var vy = call("vy");
  var vz = call("vz");
  var vdist = call("vdist");
  var vwith = call("with");
  var pick = call("at");
  var scaled = call("scaled");
  var param = (...values) => ({ $: "param", a: [values] });
  var local = (name, value, body) => ({ $: "let", a: [name, value, body] });
  var query = (behavior2, name, ...args) => ({ $: "query", a: [behavior2, name, ...args] });
  var variable = (name) => ({ $: "var", a: [name] });
  var cameraForward = call("cameraForward");
  var TIME = { $: "t" };
  var PARAM = { $: "paramIndex" };
  var DELTA = { $: "dt" };
  var INDEX = { $: "index" };
  var QUALITY = { $: "quality" };
  var FRESH = { $: "fresh" };
  var DIRECTION = { $: "direction" };
  var NORMAL = { $: "normal" };
  var CAMERA_POSITION = { $: "cameraPosition" };
  var burst = (system, count, spawn2) => ({ op: "burst", system, count, spawn: spawn2 });
  var spawn = (system, options) => ({ op: "spawn", system, spawn: options });
  var emit = (key, system, rate, options) => ({ op: "emit", key, system, rate, spawn: options });
  var mesh = (options) => ({ op: "mesh", spawn: options });
  var debris = (options) => ({ op: "debris", spawn: options });
  var decal = (...args) => ({ op: "decal", args });
  var ring = (...args) => ({ op: "ring", args });
  var flash = (...args) => ({ op: "flash", args });
  var lens = (...args) => ({ op: "lens", args });
  var screen = (change) => ({ op: "screen", ...change });
  var fireLight = (slot, point, intensity, time) => ({ op: "fire_light", slot, point, intensity, time });
  var fireLightOff = (slot) => ({ op: "fire_light_off", slot });
  var cue = (name, args, draws) => ({ op: "cue", cue: name, ...args !== void 0 ? { args } : {}, ...draws !== void 0 ? { draws } : {} });
  var call2 = (macro, ...args) => ({ op: "call", macro, args });
  var after = (time, ...steps) => ({ op: "at", time, steps });
  var when = (condition, steps, otherwise) => ({ op: "when", if: condition, steps, ...otherwise ? { otherwise } : {} });
  var repeat = (count, ...steps) => ({ op: "repeat", count, steps });
  var set = (name, value) => ({ op: "set", name, value });
  var behavior = (id, action, args) => ({ op: "behavior", id, action, ...args !== void 0 ? { args } : {} });
  var append = (name, value) => ({ op: "append", name, value });
  var camera = (eye, target, instant) => ({ op: "camera", eye, target, ...instant ? { instant } : {} });
  var post = (values) => ({ op: "post", values });
  var CENTRE = [0, 1.1, 0];
  var UP = [0, 1, 0];
  var BLOATER_CLOUD = {
    id: "bloater_cloud",
    pageId: "inchado",
    team: "creatures",
    budget: { particles: 180 },
    loop: 9,
    view: { eye: [5.5, 3.2, 6], target: [0, 1, 0] },
    timeline: [
      after(
        1,
        burst("normal", 40, { p: CENTRE, r: 0.4, sp: [1.5, 4], drag: 2.2, life: [4, 6], size: [1, 2.2], grow: 2, c0: 7309884, c1: 3885606, a: 0.32, fi: 0.08, g: 0.05 }),
        burst("normal", 30, { p: CENTRE, dir: UP, cone: 1.3, sp: [2, 4], life: 1.4, size: [0.04, 0.08], c0: 4872732, g: 9.8, fi: 0, gnd: 3, ds: [0.1, 0.2] }),
        repeat(scaled(10), debris({ p: CENTRE, dir: UP, cone: 1.2, sp: [2, 5], size: [0.07, 0.05, 0.07], k: [0.6, 1.4], c: ite(mod(INDEX, 2), 7043666, 4856338), life: 9 })),
        decal(0, 0, 0, 1.6, 6978084, { grow: 0.6, life: 60, fluid: "bile" }),
        ring([0, 0.02, 0], 4, 4, 8, 3824160, UP, 0.35),
        screen({ add: { shake: 0.15 } })
      )
    ],
    tick: [
      when(and(gt(TIME, 1), lt(TIME, 8)), [
        emit("gas", "normal", 7, { p: [0, 0.4, 0], r: 3.4, flat: true, dir: UP, cone: 1.3, sp: [0.1, 0.35], drag: 0.4, life: [3, 5], size: [1.2, 2.2], grow: 1.5, c0: 7309884, c1: 3885606, a: 0.22, fi: 0.3 }),
        emit("mote", "add", 10, { p: [0, 0.6, 0], r: 3.6, flat: true, dir: UP, cone: 0.6, sp: [0.05, 0.25], life: [1.5, 2.5], size: [0.04, 0.07], c0: 6283402, a: 0.7, fi: 0.4 })
      ])
    ]
  };
  var BLOOD = param(9046538, 5901328, 3808274, 1906964);
  var BLEED = [1, 0.7, 0.35];
  var BLOOD_HIT = {
    id: "blood_hit",
    pageId: "sangue",
    team: "creatures",
    params: { id: "age", options: ["fresh", "recent", "old", "decrepit"], default: 0 },
    budget: { particles: 70, decals: 1 },
    loop: 3.2,
    view: { eye: [2.6, 1.9, 3.4], target: [0, 1, -0.6] },
    timeline: [
      after(0.3, call2("blood_hit", [0, 1.3, 0.1], vnorm([0.15, 0.1, -1]), PARAM)),
      after(1.5, call2("blood_hit", [0.1, 1.05, 0.1], vnorm([-0.2, 0.05, -1]), PARAM, 0.8)),
      when(lt(PARAM, 3), [after(0.7, decal(0, 0, -0.2, add(0.5, mul(0.7, pick(BLEED, PARAM))), BLOOD, { grow: add(2, mul(2, pick(BLEED, PARAM))), dark: 60, dry: 3874068 }))])
    ],
    tick: [
      when(and(lt(PARAM, 2), gt(TIME, 0.3)), [
        emit("drip", "normal", param(7, 3), {
          p: [0.05, 1.15, 0.17],
          box: [0.08, 0.05, 0],
          dir: [0, 1, 0],
          cone: 0.2,
          sp: [0, 0.2],
          life: 1.2,
          size: 0.03,
          c0: BLOOD,
          g: 9.8,
          fi: 0,
          gnd: 3,
          ds: [0.04, 0.08]
        })
      ])
    ]
  };
  var UP2 = [0, 1, 0];
  var CORPSE_DECAY = {
    id: "corpse_decay",
    pageId: "corpo",
    team: "creatures",
    budget: { particles: 40 },
    loop: 8.5,
    view: { eye: [2.4, 1.6, 2.6], target: [0, 0.3, -0.6] },
    timeline: [after(0.8, decal(0, 0, -0.9, 1.1, 5901328, { grow: 1.5, dark: 5, dry: 3874068 }))],
    tick: [
      when(and(gt(TIME, 2.5), lt(TIME, 7)), [
        emit("fly", "normal", 6, { p: [0, 0.35, -0.8], r: 0.5, sp: [0.3, 0.8], life: [0.6, 1.2], size: 0.02, c0: 328965, a: 1, fi: 0.2 })
      ]),
      when(and(gt(TIME, 6.8), lt(TIME, 7.6)), [
        emit("dust", "normal", 40, { p: [0, 0.15, -0.8], box: [0.25, 0.05, 0.8], dir: UP2, cone: 0.6, sp: [0.2, 0.6], drag: 1, life: [1, 1.8], size: [0.12, 0.22], grow: 3, c0: 2828066, a: 0.5 })
      ])
    ]
  };
  var RUNNERS = [false, true, false, false, false, true, false, false, false, true];
  var RUN_SPEED = 3.8;
  var WALK_SPEED = 0.7;
  var SPEED = ite(pick(RUNNERS, INDEX), RUN_SPEED, WALK_SPEED);
  var walkTo = behavior("walkers", "walk", { index: INDEX, to: [-12, 0, query("walkers", "z", INDEX)], speed: SPEED });
  var EYES_IN_FOG = {
    id: "eyes_in_fog",
    pageId: "olhos",
    team: "creatures",
    budget: { particles: 20 },
    loop: 0,
    view: { eye: [-9, 1.7, 2], target: [6, 1.3, 2] },
    setup: [
      repeat(10, set("placeX", rnd(4, 34)), set("placeZ", rnd(-1.5, 5.5)), behavior("walkers", "place", { index: INDEX, x: variable("placeX"), z: variable("placeZ"), facing: -Math.PI / 2 }), walkTo)
    ],
    timeline: [],
    tick: [
      repeat(
        10,
        when(lt(query("walkers", "x", INDEX), -8), [behavior("walkers", "move_x", { index: INDEX, x: rnd(28, 36) }), walkTo], [when(not(query("walkers", "is_walking", INDEX)), [walkTo])]),
        when(and(pick(RUNNERS, INDEX), lt(QUALITY, 2)), [
          spawn("streak", { p: query("walkers", "point", INDEX, [0, 1.74, 0.2]), dir: [1, 0, 0], cone: 0, sp: RUN_SPEED, v: [-RUN_SPEED, 0, 0], life: 0.25, len: 0.06, c0: 15022379, c1: 4194304, a: 0.8 })
        ])
      )
    ]
  };
  var SHOULDER = [0.36, 1.46, 0.05];
  var FRESH_BLOOD = 9046538;
  var DISMEMBER = {
    id: "dismember",
    pageId: "membro",
    team: "creatures",
    budget: { particles: 60, debris: 1, decals: 4 },
    loop: 3.6,
    view: { eye: [3, 1.8, 2.2], target: [0.4, 1.1, 0] },
    timeline: [
      after(
        0.4,
        debris({ p: SHOULDER, v: [2.2, 2.5, -0.6], sp: 0, size: [0.12, 0.12, 0.66], c: 7174746, spin: 9, life: 12, bounce: 0.25 }),
        burst("normal", 12, { p: SHOULDER, r: 0.05, sp: [0.3, 1.2], drag: 3, life: [0.3, 0.6], size: [0.1, 0.16], grow: 3, c0: FRESH_BLOOD, a: 0.6 })
      )
    ],
    tick: [
      when(and(gt(TIME, 0.4), lt(TIME, 1.1)), [
        emit("jet", "normal", mul(90, ite(gt(sin(mul(sub(TIME, 0.4), 28)), 0), 1, 0.2)), { p: SHOULDER, dir: vnorm([1, 0.35, 0.1]), cone: 0.25, sp: [1.5, 3], life: 1.4, size: [0.03, 0.055], c0: FRESH_BLOOD, g: 9.8, fi: 0, gnd: 3, ds: [0.05, 0.12] })
      ])
    ]
  };
  var FRESH_BLOOD2 = 9046538;
  var HEADSHOT = {
    id: "headshot",
    pageId: "headshot",
    team: "creatures",
    budget: { particles: 70, debris: 8, decals: 1 },
    loop: 3.2,
    view: { eye: [2.2, 1.8, 3], target: [0, 1.2, -0.5] },
    timeline: [
      after(
        0.45,
        burst("normal", 20, { p: [0, 1.7, 0], r: 0.1, sp: [0.4, 1.8], drag: 3, life: [0.4, 0.75], size: [0.12, 0.2], grow: 3, c0: FRESH_BLOOD2, a: 0.7 }),
        burst("normal", 35, { p: [0, 1.7, 0], dir: vnorm([0, 0.45, -1]), cone: 0.8, sp: [2, 5], life: 1.5, size: [0.035, 0.065], c0: FRESH_BLOOD2, g: 9.8, fi: 0, gnd: 3, ds: [0.06, 0.14] }),
        repeat(scaled(8), debris({ p: [0, 1.7, 0], dir: vnorm([0, 0.6, -1]), cone: 0.9, sp: [1.5, 4], size: [0.06, 0.05, 0.06], k: [0.5, 1.2], c: ite(mod(INDEX, 2), 14274495, 7174746), life: 8 })),
        flash([0, 1.7, 0], 16724e3, 1.2, 0.08, 4)
      ),
      after(1.4, decal(0, 0, -1.5, 0.9, FRESH_BLOOD2, { grow: 2.4, dark: 60, dry: 3874068 }))
    ]
  };
  var UP3 = [0, 1, 0];
  var REANIMATION = {
    id: "reanimation",
    pageId: "reanima",
    team: "creatures",
    budget: { particles: 30 },
    loop: 6.5,
    view: { eye: [2.4, 1.4, 2.4], target: [0, 0.6, -0.4] },
    timeline: [],
    tick: [
      when(lt(TIME, 3.4), [
        when(gt(TIME, 1), [cue("zombie_arm_twitch", void 0, 2)]),
        when(gt(TIME, 0.6), [
          emit("mote", "add", 8, { p: [0, 0.2, -0.8], box: [0.25, 0.05, 0.6], dir: UP3, cone: 0.4, sp: [0.2, 0.5], life: [0.6, 1], size: [0.03, 0.05], c0: 10469978, a: 0.7, fi: 0.3 })
        ])
      ]),
      when(and(gt(TIME, 5), lt(TIME, 5.6)), [
        emit("br", "normal", 20, { p: [0, 1.68, 0.2], dir: vnorm([0, 0.3, 1]), cone: 0.3, sp: [0.6, 1.1], drag: 1.5, life: 1.2, size: [0.05, 0.1], grow: 5, c0: 14212578, a: 0.2 })
      ])
    ]
  };
  var WHITE_RING = 15262416;
  var PREPARATION_END = 1.7;
  var SHRIEK_END = 2.6;
  var SCREAMER_SHRIEK = {
    id: "screamer_shriek",
    pageId: "grito",
    team: "creatures",
    budget: { particles: 150 },
    loop: 5,
    view: { eye: [6, 3, 7], target: [0, 1, -1] },
    timeline: [
      after(
        PREPARATION_END,
        repeat(3, after(add(PREPARATION_END, mul(INDEX, 0.18)), ring([0, 0.03, 0], 0.3, 9, 0.9, WHITE_RING))),
        screen({ add: { chroma: 7, shake: 0.25 } })
      )
    ],
    tick: [
      when(lt(TIME, PREPARATION_END), [
        emit("vap", "normal", 18, { p: [0, 1.68, 0.2], dir: vnorm([0, 0.5, 1]), cone: 0.3, sp: [0.6, 1.2], drag: 1.5, life: [0.8, 1.3], size: [0.05, 0.1], grow: 5, c0: 14212578, a: 0.2 })
      ], [
        when(lt(TIME, SHRIEK_END), [
          set("shriekRadius", mul(div(sub(TIME, PREPARATION_END), 0.9), 8)),
          emit(
            "dust",
            "normal",
            140,
            local("angle", mul(rand(), 6.283), {
              p: [mul(cos(variable("angle")), variable("shriekRadius")), 0.05, mul(sin(variable("angle")), variable("shriekRadius"))],
              dir: vnorm([cos(variable("angle")), 0.6, sin(variable("angle"))]),
              cone: 0.3,
              sp: [0.6, 1.6],
              drag: 2,
              life: [0.8, 1.4],
              size: [0.2, 0.35],
              grow: 3,
              c0: 6117197,
              a: 0.35
            })
          )
        ])
      ])
    ]
  };
  function localToWorld(translation, rotation2, local2) {
    const [x, y, z] = local2;
    const [a, c, e] = [Math.cos(rotation2[0]), Math.cos(rotation2[1]), Math.cos(rotation2[2])];
    const [b, d, f] = [Math.sin(rotation2[0]), Math.sin(rotation2[1]), Math.sin(rotation2[2])];
    const [ae, af, be, bf] = [a * e, a * f, b * e, b * f];
    return [
      c * e * x + -c * f * y + d * z + translation[0],
      (af + be * d) * x + (ae - bf * d) * y + -b * c * z + translation[1],
      (bf - ae * d) * x + (be + af * d) * y + a * c * z + translation[2]
    ];
  }
  var MATERIALS = ["concrete", "metal", "wood", "glass", "flesh", "water"];
  var CAR_ORIGIN = [5.6, 0, 0.8];
  var CAR_ROTATION = [0, -0.4, 0];
  var FACING_WALL = [0, 0, 1];
  var UP4 = [0, 1, 0];
  var GLASS = 3;
  var FLESH = 4;
  var WATER = 5;
  var SHOT_TIMES = [0, 0.55, 1.1];
  var LAST_SHOT = 2;
  var BUMPER = localToWorld(CAR_ORIGIN, CAR_ROTATION, [0.96, 0.7, 0.4]);
  var CAR_SIDE = [Math.cos(CAR_ROTATION[1]), 0, -Math.sin(CAR_ROTATION[1])];
  var POINTS = [[-2, 1.6, -4.45], BUMPER, [2, 1.3, -4.36], [-5, 1.9, -4.45], [0, 1.25, 0.16], [-1.5, 0.012, 2.2]];
  var NORMALS = [FACING_WALL, CAR_SIDE, FACING_WALL, FACING_WALL, FACING_WALL, UP4];
  var EYES = [[-2, 1.6, -1.8], localToWorld(CAR_ORIGIN, CAR_ROTATION, [3, 1.4, 1.5]), [2, 1.3, -1.6], [-5, 1.9, -1.8], [0, 1.2, 2.6], [-1.5, 0.8, 4.6]];
  var WINDOW = { centreX: -5, centreY: 1.9, width: 2.6, height: 1.8, pixelsX: 256, pixelsY: 180 };
  var scatter = ite(eq(PARAM, WATER), [rnd(-0.6, 0.6), 0, rnd(-0.3, 0.3)], ite(eq(PARAM, FLESH), [rnd(-0.1, 0.1), rnd(-0.15, 0.15), 0], [rnd(-0.4, 0.4), rnd(-0.3, 0.3), 0]));
  var hitX = { $: "vx", a: [variable("hit")] };
  var hitY = { $: "vy", a: [variable("hit")] };
  var pixelX = { $: "mul", a: [{ $: "add", a: [{ $: "div", a: [{ $: "sub", a: [hitX, WINDOW.centreX] }, WINDOW.width] }, 0.5] }, WINDOW.pixelsX] };
  var pixelY = { $: "mul", a: [{ $: "sub", a: [1, { $: "add", a: [{ $: "div", a: [{ $: "sub", a: [hitY, WINDOW.centreY] }, WINDOW.height] }, 0.5] }] }, WINDOW.pixelsY] };
  var IMPACT_BY_MATERIAL = {
    id: "impact",
    pageId: "impacto",
    team: "weapons",
    params: { id: "material", options: MATERIALS, default: 0 },
    budget: { particles: 40, decals: 1 },
    loop: 2.6,
    view: { eye: [0, 1.8, 4.5], target: [0, 1.2, -2] },
    props: ["cracks"],
    timeline: [
      when({ $: "eq", a: [PARAM, WATER] }, [decal(-1.5, 0, 2.2, 3.2, 856600, { grow: 0, life: 60, ar: 0.55 })]),
      repeat(
        SHOT_TIMES.length,
        after(
          add(0.2, pick(SHOT_TIMES, INDEX)),
          set("hit", vadd(pick(POINTS, PARAM), scatter)),
          call2("impact", pick(MATERIALS, PARAM), variable("hit"), pick(NORMALS, PARAM), 1, 0),
          when(eq(PARAM, GLASS), [behavior("cracks", "crack", { x: pixelX, y: pixelY, big: eq(INDEX, LAST_SHOT) })])
        )
      ),
      when(FRESH, [camera(pick(EYES, PARAM), pick(POINTS, PARAM))])
    ]
  };
  var BLOOD2 = [9046538, 5901328, 3808274, 1906964];
  var BODY_Z = [2.2, 1, -0.2, -1.4, -2.6];
  var MUZZLE_Z = 8.5;
  var SPEED2 = 12;
  var WALL_Z = -4.4;
  var FORWARD = [0, 0, -1];
  var bulletAt = [0, 1.45, variable("bulletZ")];
  var PENETRATION = {
    id: "penetration",
    pageId: "penetra",
    team: "weapons",
    budget: { particles: 250 },
    loop: 4.2,
    view: { eye: [4.2, 2.2, 6.5], target: [0, 1.2, -0.5] },
    setup: [
      cue("zombie_visible", { index: -1, visible: false }),
      repeat(
        BODY_Z.length,
        set("bodyX", rnd(-0.05, 0.05)),
        set("bodyTurn", rnd(-0.3, 0.3)),
        append("bodiesX", variable("bodyX")),
        cue("zombie_place", { index: INDEX, x: variable("bodyX"), z: pick(BODY_Z, INDEX), turn: variable("bodyTurn") })
      )
    ],
    timeline: [set("bulletZ", MUZZLE_Z), set("bulletOn", true), call2("muzzle", "barrett", [0, 1.45, MUZZLE_Z], FORWARD)],
    tick: [
      when(variable("bulletOn"), [
        set("previousZ", variable("bulletZ")),
        set("bulletZ", sub(variable("bulletZ"), mul(SPEED2, DELTA))),
        spawn("streak", { p: bulletAt, dir: FORWARD, cone: 0, sp: 12, life: 0.04, len: 0.07, c0: 16765072 }),
        spawn("add", { p: bulletAt, size: 0.09, life: 0.05, c0: 16760944, fi: 0 }),
        spawn("normal", { p: bulletAt, r: 0.02, sp: [0, 0.05], life: [1.2, 2], size: 0.05, grow: 3, c0: 13159634, a: 0.12, fi: 0.1 }),
        repeat(
          BODY_Z.length,
          when(and(gt(variable("previousZ"), pick(BODY_Z, INDEX)), le(variable("bulletZ"), pick(BODY_Z, INDEX))), [
            call2("blood_hit", [0, 1.45, sub(pick(BODY_Z, INDEX), 0.1)], [0, 0.05, -1], mod(INDEX, 4), 0.8),
            cue("zombie_fall", { index: INDEX, delay: 0.05, duration: 0.6 }),
            after(
              add(TIME, 0.6),
              decal(pick(variable("bodiesX"), INDEX), 0, sub(pick(BODY_Z, INDEX), 1.2), 0.6, pick(BLOOD2, mod(INDEX, 4)), { grow: 2, dark: 60, dry: 3874068 })
            )
          ])
        ),
        when(lt(variable("bulletZ"), WALL_Z), [set("bulletOn", false), call2("impact", "concrete", [0, 1.45, -4.45], [0, 0, 1], 2.2)])
      ])
    ]
  };
  var TIP = [-0.8, 1.38, 3.4 - 0.78];
  var PORT = [-0.76, 1.4, 3.32];
  var FORWARD2 = [0, 0, -1];
  var UP5 = [0, 1, 0];
  var BURST_SHOTS = 12;
  var CASINGS_AND_MAGAZINE = {
    id: "casings_and_magazine",
    pageId: "capsulas",
    team: "weapons",
    budget: { particles: 200, debris: 13 },
    loop: 4.6,
    view: { eye: [0.9, 1.3, 4.6], target: [-0.6, 0.6, 3.1] },
    setup: [cue("gun_visible", { visible: true }), cue("zombie_visible", { index: -1, visible: false })],
    timeline: [
      repeat(
        BURST_SHOTS,
        after(add(0.2, mul(INDEX, 0.1)), call2("muzzle", "ak", TIP, FORWARD2), call2("casing", PORT, ""), cue("gun_recoil", { kick: 0.05 }))
      ),
      after(1.8, debris({ p: [-0.8, 1.15, 3.3], v: [0.1, -0.5, 0.1], sp: 0, size: [0.05, 0.2, 0.09], c: 2763306, spin: 3, life: 20, bounce: 0.2 }))
    ],
    tick: [
      when(and(gt(TIME, 1.4), lt(TIME, 3.6)), [
        emit("hot", "normal", 10, { p: TIP, dir: UP5, cone: 0.25, sp: [0.2, 0.5], life: [1.4, 2.2], size: [0.03, 0.06], grow: 5, c0: 10132118, a: 0.18, g: -0.2, fi: 0.2 })
      ])
    ]
  };
  var FROM = [-4, 1.6, 5];
  var TARGET = [0, 0, -0.5];
  var UP6 = [0, 1, 0];
  var FLIGHT = 1;
  var ARC_HEIGHT = 2.2;
  var GLASS_GREEN = 3828282;
  var OBJECT_ID_DRAWS = 12;
  var at = (offset) => vadd(TARGET, offset);
  var MOLOTOV = {
    id: "molotov",
    pageId: "molotov",
    team: "weapons",
    lab: "molotov",
    budget: { particles: 300, lights: 1 },
    loop: 9.5,
    view: { eye: [5, 3, 6.5], target: [0, 0.6, -0.5] },
    // three.js draws 12 random numbers (the object ids of the bottle's geometry, material and mesh) the first time the page builds the bottle
    setup: [cue("zombie_visible", { index: -1, visible: false }), when(FRESH, [cue("prop_created", { prop: "bottle" }, OBJECT_ID_DRAWS)])],
    timeline: [set("landed", false), cue("bottle_visible", { visible: true })],
    tick: [
      when(lt(TIME, FLIGHT), [
        set("bottle", vwith(vlerp(FROM, TARGET, TIME), 1, add(lerp2(FROM[1], TARGET[1], TIME), mul(sin(mul(TIME, Math.PI)), ARC_HEIGHT)))),
        cue("bottle_move", { position: variable("bottle"), spin: mul(10, DELTA) }),
        emit("wick", "add", 40, { p: vadd(variable("bottle"), [0, 0.12, 0]), r: 0.03, sp: [0.1, 0.3], life: [0.15, 0.3], size: [0.08, 0.14], grow: 0.5, c0: 16765562, c1: 16732176, fi: 0, g: -1 }),
        emit("wsm", "normal", 14, { p: variable("bottle"), size: [0.06, 0.1], grow: 4, life: [0.8, 1.2], c0: 3814704, a: 0.3, sp: [0, 0.2] })
      ], [
        when(not(variable("landed")), [
          set("landed", true),
          cue("bottle_visible", { visible: false }),
          repeat(scaled(12), debris({ p: at([0, 0.1, 0]), dir: UP6, cone: 1.3, sp: [1, 3], size: [0.04, 0.01, 0.04], c: GLASS_GREEN, life: 12 })),
          burst("add", 45, { p: at([0, 0.15, 0]), dir: UP6, cone: 1.35, sp: [2, 4], drag: 2, life: [0.3, 0.6], size: [0.3, 0.5], c0: 16765562, c1: 10493960, fi: 0.05 }),
          flash(at([0, 0.6, 0]), 16747056, 6, 0.3, 12, true),
          decal(TARGET[0], 0, TARGET[2], 4.2, 854793, { grow: 0.8, life: 60 })
        ])
      ]),
      when(and(gt(TIME, FLIGHT), lt(TIME, 8.2)), [
        set("poolRadius", min(2.2, add(0.5, mul(sub(TIME, 1), 2.1)))),
        set("poolFade", ite(gt(TIME, 7), max(0.1, sub(1, div(sub(TIME, 7), 1.2))), 1)),
        call2("fire_emit", "mol", at([0, 0.05, 0]), variable("poolRadius"), mul(1.6, variable("poolFade")), { smoke: 16 }),
        fireLight(0, at([0, 1, 0]), mul(3.2, variable("poolFade")), TIME)
      ], [
        when(ge(TIME, 8.2), [
          fireLightOff(0),
          emit("emb", "add", 6, { p: TARGET, r: 2, flat: true, size: [0.04, 0.07], life: [0.6, 1.2], c0: 16738848, a: 0.8, fi: 0.3 })
        ])
      ])
    ]
  };
  var BODIES = [[1.6, 0.8], [-1.8, 1.2], [0.6, -2], [-1, -1.8], [2.4, -1.2]];
  var BODY_X = BODIES.map(([x]) => x);
  var BODY_Z2 = BODIES.map(([, z]) => z);
  var FACING = BODIES.map(([x, z]) => Math.atan2(-x, -z));
  var FUSE = 1.8;
  var GRAVITY = 9.8;
  var FLOOR = 0.07;
  var BOUNCE = -0.4;
  var SIDE_LOSS = 0.5;
  var GRENADE = {
    id: "grenade",
    pageId: "granada",
    team: "weapons",
    lab: "m67",
    budget: { particles: 400, debris: 16, decals: 1 },
    loop: 6.5,
    view: { eye: [7, 3.4, 7.5], target: [0, 0.8, -0.2] },
    setup: [
      cue("zombie_visible", { index: -1, visible: false }),
      // three.js draws 12 random numbers (the object ids of the grenade's geometry, material and mesh) the first time the page builds it
      when(FRESH, [cue("prop_created", { prop: "grenade" }, 12)]),
      repeat(BODIES.length, cue("zombie_place", { index: INDEX, x: pick(BODY_X, INDEX), z: pick(BODY_Z2, INDEX), turn: pick(FACING, INDEX) }))
    ],
    timeline: [
      set("px", -4),
      set("py", 1.4),
      set("pz", 4.5),
      set("vx", 3.2),
      set("vy", 2.4),
      set("vz", -3.6),
      set("boom", false),
      cue("grenade_visible", { visible: true })
    ],
    tick: [
      when(lt(TIME, FUSE), [
        set("vy", sub(variable("vy"), mul(GRAVITY, DELTA))),
        set("px", add(variable("px"), mul(variable("vx"), DELTA))),
        set("py", add(variable("py"), mul(variable("vy"), DELTA))),
        set("pz", add(variable("pz"), mul(variable("vz"), DELTA))),
        when(lt(variable("py"), FLOOR), [
          set("py", FLOOR),
          set("vy", mul(variable("vy"), BOUNCE)),
          set("vx", mul(variable("vx"), SIDE_LOSS)),
          set("vz", mul(variable("vz"), SIDE_LOSS))
        ]),
        cue("grenade_move", { position: [variable("px"), variable("py"), variable("pz")] })
      ], [
        when(not(variable("boom")), [
          set("boom", true),
          cue("grenade_visible", { visible: false }),
          call2("explode", [variable("px"), 0, variable("pz")], 1),
          repeat(
            BODIES.length,
            cue("zombie_turn_and_fall", {
              index: INDEX,
              turn: atan2(neg(sub(pick(BODY_X, INDEX), variable("px"))), neg(sub(pick(BODY_Z2, INDEX), variable("pz")))),
              delay: 0.02,
              duration: 0.45
            })
          )
        ])
      ])
    ]
  };
  var BARREL_LID_KG = 4;
  var BARREL = [-4.4, 0, 1.4];
  var UP7 = [0, 1, 0];
  var RED = 10165272;
  var YELLOW = 14200874;
  var POOLS = 3;
  var above = (height) => vadd(BARREL, [0, height, 0]);
  var EXPLOSIVE_BARREL = {
    id: "explosive_barrel",
    pageId: "barril",
    team: "weapons",
    lab: "barrel",
    budget: { particles: 450, lights: 1 },
    loop: 9,
    view: { eye: [2.4, 3, 7.5], target: [-4.4, 1.6, 1.4] },
    setup: [cue("zombie_visible", { index: -1, visible: false })],
    timeline: [
      set("pools", []),
      after(
        0.4,
        cue("barrel_visible", { visible: false }),
        call2("explode", BARREL, 1.3, RED),
        burst("add", 30, { p: above(0.8), r: 0.4, dir: UP7, cone: 0.25, sp: [3, 5], drag: 1.2, life: [1, 1.6], size: [0.9, 1.4], grow: 1.4, c0: 16756816, c1: 3804421, g: -1, fi: 0.05 }),
        debris({ p: above(1), v: [0.6, 9, 0.3], sp: 0, size: [0.7, 0.05, 0.7], c: RED, spin: 8, life: 12, mass: BARREL_LID_KG, material: "steel" }),
        repeat(scaled(8), debris({ p: BARREL, dir: UP7, cone: 1, sp: [3, 7], size: [0.25, 0.04, 0.18], c: ite(mod(INDEX, 2), RED, YELLOW), life: 12 })),
        repeat(
          POOLS,
          set("poolAngle", add(mul(INDEX, 2.1), rnd(0, 0.6))),
          append("pools", vadd(BARREL, [mul(cos(variable("poolAngle")), 1.4), 0.05, mul(sin(variable("poolAngle")), 1.4)]))
        )
      )
    ],
    tick: [
      when(and(variable("pools"), gt(TIME, 0.5), lt(TIME, 6)), [
        set("poolFade", ite(gt(TIME, 5), sub(1, sub(TIME, 5)), 1)),
        repeat(POOLS, call2("fire_emit", concat("bp", INDEX), { $: "at", a: [variable("pools"), INDEX] }, 0.45, mul(0.6, variable("poolFade")), { smoke: 6 })),
        fireLight(0, above(1), mul(2.6, variable("poolFade")), TIME)
      ]),
      when(and(gt(TIME, 0.6), lt(TIME, 8)), [
        emit("col", "normal", 6, { p: above(1.5), r: 0.6, dir: UP7, cone: 0.2, sp: [1.5, 2.5], v: [0.4, 0, 0], drag: 0.05, life: [4, 6], size: [1.2, 1.8], grow: 3, c0: 1710103, c1: 789776, a: 0.5, fi: 0.2 })
      ]),
      when(ge(TIME, 6), [fireLightOff(0)])
    ]
  };
  var WEAPONS = ["glock", "ak", "r870", "barrett"];
  var TIP2 = [-0.8, 1.38, 3.4 - 0.78];
  var PORT2 = [-0.76, 1.4, 3.32];
  var FORWARD3 = [0, 0, -1];
  var NORMAL2 = [0, 0, 1];
  var WALL_Z2 = -4.45;
  var SHOTS = [[0, 0.45, 0.9], [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6], [0], [0]];
  var SHOT_TIME = pick(pick(SHOTS, PARAM), INDEX);
  var AK = 1;
  var SHOTGUN = 2;
  var BARRETT = 3;
  var MUZZLE_FLASH = {
    id: "muzzle_flash",
    pageId: "muzzle",
    team: "weapons",
    params: { id: "weapon", options: ["glock", "ak", "r870", "barrett"], default: 1 },
    budget: { particles: 60, lights: 1 },
    loop: 2.4,
    view: { eye: [1.8, 1.8, 5.2], target: [-0.8, 1.3, 1.4] },
    timeline: [
      repeat(
        param(3, 7, 1, 1),
        after(
          add(0.2, SHOT_TIME),
          call2("muzzle", pick(WEAPONS, PARAM), TIP2, FORWARD3),
          when(ne(PARAM, SHOTGUN), [call2("casing", PORT2, ite(eq(PARAM, BARRETT), "50", ""))]),
          set("target", [add(-0.8, rnd(-0.4, 0.4)), add(1.4, rnd(-0.3, 0.3)), WALL_Z2]),
          when(
            eq(PARAM, SHOTGUN),
            [repeat(8, call2("impact", "concrete", [add(-0.8, rnd(-0.5, 0.5)), add(1.4, rnd(-0.4, 0.4)), WALL_Z2], NORMAL2, 0.35))],
            [call2("impact", "concrete", variable("target"), NORMAL2, ite(eq(PARAM, BARRETT), 2, 1))]
          ),
          when(and(eq(PARAM, AK), eq(mod(round(mul(SHOT_TIME, 10)), 3), 0)), [spawn("streak", { p: TIP2, dir: FORWARD3, cone: 0, sp: 90, life: 0.09, len: 0.025, c0: 16752704, a: 1 })])
        )
      ),
      when(eq(PARAM, SHOTGUN), [after(0.75, call2("casing", PORT2, "shell"))])
    ]
  };
  var FACING2 = [0, 0, 1];
  var SHOPFRONT_GLASS = {
    id: "shopfront_glass",
    pageId: "vidro",
    team: "destruction",
    budget: { debris: 80, decals: 1 },
    loop: 5,
    view: { eye: [-2.4, 1.8, 1.2], target: [-5, 1.4, -4] },
    timeline: [
      after(0.3, call2("impact", "glass", [-5.4, 2.2, -4.45], FACING2), behavior("cracks", "crack", { x: 97, y: 59, big: false })),
      after(1, call2("impact", "glass", [-4.5, 1.6, -4.45], FACING2), behavior("cracks", "crack", { x: 177, y: 108, big: true })),
      after(
        1.8,
        cue("glass_pane_gone"),
        screen({ add: { shake: 0.08 } }),
        repeat(
          scaled(75),
          debris({ p: [-5, 1.9, -4.42], box: [1.25, 0.85, 0.02], v: [rnd(-0.4, 0.4), rnd(-0.5, 0.8), rnd(0.6, 2)], sp: 0, size: [rnd(0.05, 0.18), 6e-3, rnd(0.05, 0.18)], c: 11061464, spin: 14, life: 30, bounce: 0.15 })
        ),
        burst("add", 30, { p: [-5, 1.9, -4.3], box: [1.2, 0.8, 0.05], size: [0.02, 0.05], life: [0.2, 0.6], c0: 16777215, a: 0.9, fi: 0.3 }),
        burst("normal", 20, { p: [-5, 1.3, -4.2], box: [1.2, 0.5, 0.1], sp: [0.2, 0.6], drag: 2, life: [0.8, 1.4], size: [0.12, 0.2], grow: 3, c0: 12572386, a: 0.2 })
      )
    ]
  };
  function normalized(vector2) {
    const length = Math.sqrt(vector2[0] * vector2[0] + vector2[1] * vector2[1] + vector2[2] * vector2[2]) || 1;
    const inverse = 1 / length;
    return [vector2[0] * inverse, vector2[1] * inverse, vector2[2] * inverse];
  }
  function plus(vector2, x, y, z) {
    return [vector2[0] + x, vector2[1] + y, vector2[2] + z];
  }
  function scaledBy(vector2, factor) {
    return [vector2[0] * factor, vector2[1] * factor, vector2[2] * factor];
  }
  function plusScaled(vector2, direction, factor) {
    return [vector2[0] + direction[0] * factor, vector2[1] + direction[1] * factor, vector2[2] + direction[2] * factor];
  }
  function negated(vector2) {
    return [-vector2[0], -vector2[1], -vector2[2]];
  }
  var FRAME_DUST = normalized([0, -0.3, 1]);
  var SPLINTER_DIRECTION = normalized([0, 0.3, 1]);
  var FALL_SECONDS = 0.4;
  var blow = (heavy) => [
    cue("door_shake", { strength: 0.25 }),
    burst("normal", heavy ? 24 : 12, { p: [2, 2.3, -4.38], box: [0.6, 0.05, 0.02], dir: FRAME_DUST, cone: 0.6, sp: [0.2, 0.8], drag: 1.5, life: [0.8, 1.4], size: [0.08, 0.16], grow: 3, c0: 8024934, a: 0.45, g: 0.4 }),
    repeat(scaled(heavy ? 5 : 2), debris({ p: [add(2, rnd(-0.5, 0.5)), rnd(0.4, 2), -4.36], dir: SPLINTER_DIRECTION, cone: 0.6, sp: [1, 2.5], size: [0.015, 0.015, 0.1], c: 8017200, life: 12 }))
  ];
  var DOOR_STAGES = {
    id: "door_stages",
    pageId: "porta",
    team: "destruction",
    budget: { particles: 120, debris: 6 },
    loop: 7.5,
    view: { eye: [4.2, 1.7, 1.4], target: [2, 1.1, -4] },
    setup: [behavior("walkers", "place", { index: 0, x: 2, z: -5.4, facing: 0 })],
    timeline: [
      after(0.5, ...blow(false)),
      after(1.2, ...blow(false)),
      after(1.9, ...blow(true), cue("door_plank_crack", { stage: 1 })),
      after(2.7, ...blow(false)),
      after(
        3.3,
        ...blow(true),
        cue("door_plank_fall", { stage: 2 }),
        repeat(3, debris({ p: [add(2, mul(sub(INDEX, 1), 0.4)), 1.1, -4.3], v: [rnd(-0.3, 0.3), 0.5, 1.2], sp: 0, size: [0.38, 0.68, 0.07], c: 5913634, spin: 4, life: 20, bounce: 0.15, material: "wood_soft" }))
      ),
      after(4.4, set("fall", 0), set("falling", true), cue("door_fall", { stage: 3 })),
      after(4.6, behavior("walkers", "walk", { index: 0, to: [2, 0, -2.2], speed: 0.9 }))
    ],
    tick: [
      when(variable("falling"), [
        set("fall", add(variable("fall"), DELTA)),
        set("progress", min(1, div(variable("fall"), FALL_SECONDS))),
        when(and(ge(variable("progress"), 1), not(variable("landed"))), [
          set("landed", true),
          screen({ add: { shake: 0.2 } }),
          burst("normal", 45, { p: [2, 0.15, -3.4], box: [0.7, 0.05, 1], dir: [0, 1, 0], cone: 1.4, sp: [0.6, 2], drag: 1.8, life: [1.5, 2.8], size: [0.25, 0.5], grow: 3, c0: 6972506, a: 0.45 })
        ])
      ])
    ]
  };
  var CENTRE2 = [-1.4, 3.35, -3.75];
  var BUILDING_COLLAPSE = {
    id: "building_collapse",
    pageId: "desaba",
    team: "destruction",
    budget: { particles: 350, debris: 26 },
    loop: 8,
    view: { eye: [4, 2.4, 5], target: [-1.4, 1.4, -2.8] },
    setup: [cue("zombie_visible", { index: -1, visible: false })],
    timeline: [
      after(
        1.5,
        cue("slab_gone"),
        screen({ add: { shake: 0.3 } }),
        repeat(6, debris({ p: CENTRE2, box: [2, 0.05, 0.6], v: [rnd(-0.5, 0.5), rnd(-0.5, 0), rnd(0, 0.8)], sp: 0, size: [rnd(0.5, 1.1), 0.25, rnd(0.4, 0.8)], c: 7236195, spin: 3, life: 30, bounce: 0.1, material: "brick" })),
        repeat(scaled(20), debris({ p: CENTRE2, box: [2.1, 0.1, 0.7], v: [rnd(-1, 1), rnd(-1, 1), rnd(0, 1.5)], sp: 0, size: [0.12, 0.1, 0.12], k: [0.5, 1.5], c: 6183508, life: 30 }))
      ),
      after(
        2.15,
        screen({ add: { shake: 0.45 } }),
        repeat(
          scaled(70),
          spawn("normal", local("angle", rnd(-0.4, 3.5), {
            p: [add(-1.4, rnd(-2, 2)), 0.2, add(-3.4, rnd(-0.5, 0.5))],
            dir: vnorm([mul(cos(variable("angle")), 0.6), 0.25, abs(sin(variable("angle")))]),
            cone: 0.5,
            sp: [1, 3.2],
            drag: 1.1,
            life: [3, 6],
            size: [0.7, 1.2],
            grow: 3,
            c0: 8024680,
            c1: 4867648,
            a: 0.5,
            fi: 0.12
          }))
        )
      )
    ],
    tick: [
      when(and(gt(TIME, 0.3), lt(TIME, 1.5)), [
        emit("trk", "normal", 30, { p: [add(-1.4, rnd(-2, 2)), 3.2, -3.05], dir: [0, -1, 0], cone: 0.1, sp: [0.2, 0.5], life: [1, 1.6], size: [0.04, 0.08], grow: 2.5, c0: 9077880, a: 0.5, g: 1 }),
        when(lt(rand(), mul(DELTA, 6)), [debris({ p: [add(-1.4, rnd(-2, 2)), 3.2, -3.05], sp: 0.2, size: [0.04, 0.04, 0.04], c: 7236195, life: 10 })])
      ])
    ]
  };
  var FIRING_FROM = [0.6, 1.3, 7];
  var FIRING_DIRECTION = normalized([-2.8, -0.4, -4.4]);
  var WALL_CENTRE = [-2.2, 1, 2.6];
  var BLOCK_WALL = {
    id: "block_wall",
    pageId: "parede",
    team: "destruction",
    budget: { particles: 300, debris: 16 },
    loop: 8,
    view: { eye: [0.4, 1.7, 6.6], target: [-2.2, 0.9, 2.4] },
    props: ["blocks"],
    setup: [cue("zombie_visible", { index: -1, visible: false }), cue("work_light", { intensity: 2.2 })],
    timeline: [
      repeat(
        14,
        after(
          add(0.3, mul(INDEX, 0.11)),
          call2("muzzle", "ak", FIRING_FROM, FIRING_DIRECTION),
          behavior("blocks", "hit", { x: rnd(-1.3, 1.3), y: rnd(0.4, 1.9), scale: 1 })
        )
      ),
      after(2.2, behavior("blocks", "hit", { x: -0.2, y: 1.1, scale: 2.2 })),
      after(
        3,
        screen({ add: { shake: 0.4 } }),
        behavior("blocks", "collapse", { x: -0.2, y: 1.1 }),
        burst("normal", 30, { p: WALL_CENTRE, box: [1.4, 0.8, 0.2], sp: [0.3, 1.2], drag: 1.5, life: [1.5, 2.6], size: [0.4, 0.7], grow: 3, c0: 9078138, c1: 4867648, a: 0.45 }),
        repeat(scaled(16), debris({ p: WALL_CENTRE, box: [1.3, 0.8, 0.1], sp: [1, 3], size: [0.08, 0.07, 0.08], k: [0.5, 1.5], c: 7236195, life: 20 }))
      ),
      after(
        3.6,
        screen({ add: { shake: 0.25 } }),
        repeat(
          scaled(60),
          spawn("normal", local("angle", rnd(0, 6.283), {
            p: [add(-2.2, rnd(-1.4, 1.4)), 0.2, add(2.4, rnd(-0.6, 0.4))],
            dir: vnorm([cos(variable("angle")), 0.3, sin(variable("angle"))]),
            cone: 0.4,
            sp: [0.8, 2.4],
            drag: 1.3,
            life: [2.5, 4.5],
            size: [0.6, 1],
            grow: 3,
            c0: 8024680,
            c1: 4867648,
            a: 0.45,
            fi: 0.12
          }))
        )
      )
    ]
  };
  var SPOT = [-2.2, 0, 2.6];
  var UP8 = [0, 1, 0];
  var HITS = [[0.4, 1.4], [0.75, 1], [0.3, 0.7], [0.6, 1.7], [0.5, 1.2]];
  var HIT_X = HITS.map(([x]) => x);
  var HIT_Y = HITS.map(([, y]) => y);
  var SPARK_DIRECTION = normalized([0, 0.3, 1]);
  var CHIP_DIRECTION = normalized([0, 0.2, 1]);
  var HINGE_DIRECTION = normalized([1, 0.3, 1]);
  var SCRAPE_DIRECTION = normalized([0, 0.4, 1]);
  var FALL_SECONDS2 = 0.45;
  var SCRAPES = 5;
  var METAL_DOOR_EFFECT = {
    id: "metal_door",
    pageId: "portametal",
    team: "destruction",
    budget: { particles: 160, debris: 20 },
    loop: 7.5,
    view: { eye: [0.6, 1.6, 6.2], target: [-2.2, 1.1, 2.6] },
    props: ["plate"],
    setup: [
      cue("zombie_visible", { index: -1, visible: false }),
      cue("work_light", { intensity: 2.2 }),
      behavior("walkers", "place", { index: 3, x: SPOT[0] + 0.1, z: SPOT[2] - 0.7, facing: 0 })
    ],
    timeline: [
      repeat(
        HITS.length,
        after(
          add(0.5, mul(INDEX, 0.75)),
          cue("zombie_swing", { index: 3, side: mod(INDEX, 2) }),
          after(
            add(0.5, mul(INDEX, 0.75), 0.15),
            behavior("plate", "dent", { x: pick(HIT_X, INDEX), y: pick(HIT_Y, INDEX), radius: 0.42, depth: add(0.09, mul(INDEX, 0.025)) }),
            set("spot", [add(SPOT[0] - 0.56, pick(HIT_X, INDEX)), pick(HIT_Y, INDEX), SPOT[2] + 0.06]),
            call2("spark_at", variable("spot"), SPARK_DIRECTION, 8),
            repeat(scaled(5), debris({ p: variable("spot"), dir: CHIP_DIRECTION, cone: 0.9, sp: [0.8, 2.2], size: [0.035, 4e-3, 0.03], k: [0.6, 1.4], c: ite(mod(INDEX, 2), 5333594, 9080710), life: 20, spin: 16 })),
            call2("rust_at", variable("spot"), 6),
            cue("door_dent", { level: min(3, add(1, floor(div(INDEX, 1.7)))) })
          )
        )
      ),
      after(4.4, call2("spark_at", [SPOT[0] - 0.6, 2.05, SPOT[2] + 0.05], HINGE_DIRECTION, 30, 1.2), screen({ add: { shake: 0.15 } }), set("fall", 0), set("falling", true), cue("door_hinge_burst")),
      after(5.2, behavior("walkers", "walk", { index: 3, to: [SPOT[0], 0, SPOT[2] + 2.4], speed: 0.8 }))
    ],
    tick: [
      when(variable("falling"), [
        set("fall", add(variable("fall"), DELTA)),
        set("progress", min(1, div(variable("fall"), FALL_SECONDS2))),
        when(and(ge(variable("progress"), 1), not(variable("landed"))), [
          set("landed", true),
          screen({ add: { shake: 0.3 } }),
          repeat(SCRAPES, call2("spark_at", [add(SPOT[0] - 0.5, mul(INDEX, 0.27)), 0.03, SPOT[2] + 2.1], SCRAPE_DIRECTION, 8, 1)),
          burst("normal", 40, { p: [SPOT[0], 0.15, SPOT[2] + 1.2], box: [0.6, 0.05, 1], dir: UP8, cone: 1.4, sp: [0.6, 2], drag: 1.8, life: [1.4, 2.4], size: [0.25, 0.5], grow: 3, c0: 6972506, a: 0.45 })
        ])
      ])
    ]
  };
  var PUSHERS = [[-0.6, 0.45], [0.1, 0.5], [0.6, 0.42], [-0.1, 1]];
  var BEND_LIMIT = 0.42;
  var BEND_STEP = 4e-3;
  var FALL_SECONDS3 = 0.55;
  var WELD = normalized([0, 0.3, 1]);
  var IRON_RAILING = {
    id: "iron_railing",
    pageId: "grade",
    team: "destruction",
    budget: { particles: 200 },
    loop: 7.5,
    view: { eye: [1.4, 1.8, 6.4], target: [-2.2, 0.7, 2.4] },
    setup: [
      cue("zombie_visible", { index: -1, visible: false }),
      cue("work_light", { intensity: 2.2 }),
      set("bend", 0),
      ...PUSHERS.map(([x, dz], index) => behavior("walkers", "place", { index, x: SPOT[0] + x, z: SPOT[2] - dz, facing: 0 }))
    ],
    timeline: [
      after(1.6, call2("spark_at", [SPOT[0], 0.75, SPOT[2] + 0.05], WELD, 20, 1), screen({ add: { shake: 0.08 } }), cue("weld_burst")),
      after(3.2, call2("spark_at", [SPOT[0] + 0.02, 1.2, SPOT[2] + 0.1], WELD, 20, 1), screen({ add: { shake: 0.1 } })),
      after(
        4.3,
        set("fall", 0),
        set("falling", true),
        call2("spark_at", [SPOT[0] - 1.5, 0.25, SPOT[2]], normalized([-0.3, 0.5, 1]), 14, 1),
        call2("spark_at", [SPOT[0] + 1.5, 0.25, SPOT[2]], normalized([0.3, 0.5, 1]), 14, 1),
        cue("railing_gave_way")
      ),
      after(
        4.9,
        repeat(PUSHERS.length, behavior("walkers", "walk", { index: INDEX, to: [add(SPOT[0], pick(PUSHERS.map(([x]) => x), INDEX)), 0, add(SPOT[2], 2.6, mul(INDEX, 0.3))], speed: 0.7 }))
      )
    ],
    tick: [
      when(lt(TIME, 4.3), [
        set("target", min(BEND_LIMIT, mul(TIME, 0.1))),
        when(gt(sub(variable("target"), variable("bend")), BEND_STEP), [set("bend", variable("target")), cue("railing_bend", { amount: variable("bend") })]),
        emit("rust", "normal", 10, { p: [add(SPOT[0], rnd(-0.6, 0.6)), rnd(0.3, 1.2), add(SPOT[2], mul(variable("bend"), 0.8))], sp: [0, 0.2], life: [0.8, 1.2], size: [0.015, 0.03], c0: 8014378, a: 0.9, g: 6, fi: 0, gnd: 1 })
      ]),
      when(variable("falling"), [
        set("fall", add(variable("fall"), DELTA)),
        set("progress", min(1, div(variable("fall"), FALL_SECONDS3))),
        when(and(ge(variable("progress"), 1), not(variable("landed"))), [
          set("landed", true),
          screen({ add: { shake: 0.25 } }),
          repeat(4, call2("spark_at", [add(SPOT[0] - 1.2, mul(INDEX, 0.8)), 0.04, SPOT[2] + 1.2], normalized([0, 0.5, 1]), 6, 1)),
          burst("normal", 30, { p: [SPOT[0], 0.12, SPOT[2] + 0.8], box: [1.4, 0.05, 0.5], dir: UP8, cone: 1.4, sp: [0.5, 1.6], drag: 1.8, life: [1.2, 2.2], size: [0.2, 0.4], grow: 3, c0: 6972506, a: 0.4 })
        ])
      ])
    ]
  };
  var ORDER = [3, 4, 8, 5, 9, 2, 7];
  var PLANK_X = Array.from({ length: 12 }, (_, index) => -1.43 + index * 0.26);
  var BODIES2 = [[-0.8, 0.6], [0.5, 0.7], [0, 1.2]];
  var SPLINTER_DIRECTION2 = normalized([0, 0.4, 1]);
  var FALL_SECONDS4 = 0.5;
  var PLANK_HEIGHT = 1.3;
  var WOODEN_FENCE = {
    id: "wooden_fence",
    pageId: "cerca",
    team: "destruction",
    budget: { particles: 150, debris: 12 },
    loop: 7.5,
    view: { eye: [1, 1.6, 6], target: [-2.2, 0.7, 2.4] },
    setup: [
      cue("zombie_visible", { index: -1, visible: false }),
      cue("work_light", { intensity: 2.2 }),
      ...BODIES2.map(([x, dz], index) => behavior("walkers", "place", { index, x: SPOT[0] + x, z: SPOT[2] - dz, facing: 0 }))
    ],
    timeline: [
      repeat(
        ORDER.length,
        after(
          add(0.4, mul(INDEX, 0.5)),
          set("cut", rnd(0.32, 0.6)),
          set("top", sub(PLANK_HEIGHT, variable("cut"))),
          set("break", [add(SPOT[0], pick(PLANK_X, pick(ORDER, INDEX))), variable("cut"), SPOT[2]]),
          cue("zombie_swing", { index: mod(INDEX, 3), side: mod(INDEX, 2) }),
          cue("plank_snap", { plank: pick(ORDER, INDEX), cut: variable("cut") }),
          debris({ p: vadd(variable("break"), [0, div(variable("top"), 2), 0]), v: [rnd(-0.8, 0.8), rnd(1.5, 3), rnd(1.5, 3)], sp: 0, size: [0.17, variable("top"), 0.035], c: 9071172, spin: 7, life: 20, bounce: 0.2 }),
          repeat(scaled(6), debris({ p: variable("break"), dir: SPLINTER_DIRECTION2, cone: 0.9, sp: [1, 3], size: [0.012, 0.012, 0.1], k: [0.6, 1.4], c: 11569754, life: 20 })),
          burst("normal", 8, { p: variable("break"), dir: [0, 0, 1], cone: 0.8, sp: [0.4, 1.4], drag: 2, life: [0.8, 1.4], size: [0.1, 0.18], grow: 3, c0: 8020040, a: 0.4 })
        )
      ),
      after(
        4.2,
        set("fall", 0),
        set("falling", true),
        repeat(scaled(10), debris({ p: [add(SPOT[0], rnd(-1.4, 1.4)), 1, SPOT[2]], dir: SPLINTER_DIRECTION2, cone: 0.9, sp: [1, 3], size: [0.012, 0.012, 0.1], c: 11569754, life: 20 })),
        cue("fence_rail_cracked")
      ),
      after(4.8, repeat(BODIES2.length, behavior("walkers", "walk", { index: INDEX, to: [add(SPOT[0], pick(BODIES2.map(([x]) => x), INDEX)), 0, SPOT[2] + 2.5], speed: 0.75 })))
    ],
    tick: [
      when(variable("falling"), [
        set("fall", add(variable("fall"), DELTA)),
        set("progress", min(1, div(variable("fall"), FALL_SECONDS4))),
        when(and(ge(variable("progress"), 1), not(variable("landed"))), [
          set("landed", true),
          screen({ add: { shake: 0.2 } }),
          burst("normal", 35, { p: [SPOT[0], 0.12, SPOT[2] + 0.8], box: [1.5, 0.05, 0.5], dir: UP8, cone: 1.4, sp: [0.5, 1.6], drag: 1.8, life: [1.2, 2.2], size: [0.25, 0.45], grow: 3, c0: 6969928, a: 0.4 })
        ])
      ])
    ]
  };
  var at2 = (x, y, z) => [SPOT[0] + x, SPOT[1] + y, SPOT[2] + z];
  var FRONT_LEG = at2(-0.52, 0.2, 0.32);
  var TOP_CORNER = at2(0.3, 0.78, 0.2);
  var TOP_PIECE = at2(-0.3, 0.78, -0.2);
  var FAR_CORNER = at2(0.3, 0.78, -0.2);
  var HOLE_OBJECT_ID_DRAWS = 12;
  var HOLES = 9;
  var GLOCK_FROM = [-0.4, 1, 6];
  var SHOTGUN_FROM = [0.2, 1.1, 4.6];
  var toward = (target, from) => normalized([target[0] - from[0], target[1] - from[1], target[2] - from[2]]);
  var HIT_POINT_BREAKAGE = {
    id: "hit_point_breakage",
    pageId: "pontos",
    team: "destruction",
    budget: { particles: 120, debris: 20 },
    loop: 7.5,
    view: { eye: [0.2, 1.6, 5.4], target: [-2.2, 0.6, 2.6] },
    setup: [cue("zombie_visible", { index: -1, visible: false }), cue("work_light", { intensity: 2.2 })],
    timeline: [
      after(
        0.6,
        call2("muzzle", "glock", GLOCK_FROM, toward(FRONT_LEG, GLOCK_FROM)),
        call2("chips", FRONT_LEG, normalized([0, 0.2, 1]), 6),
        cue("table_part_detached", { part: "front_leg" }),
        debris({ p: FRONT_LEG, v: [0.4, 0.6, 1.4], sp: 0, size: [0.07, 0.4, 0.07], c: 8017200, spin: 6, life: 20, bounce: 0.25 }),
        cue("table_tilt")
      ),
      after(
        2.2,
        repeat(8, call2("chips", vadd(TOP_CORNER, [add(-0.3, mul(INDEX, 0.08)), 0.03, 0]), normalized([0, 0.6, 1]), 1, 0.4)),
        cue("table_part_detached", { part: "top_corner" }),
        debris({ p: TOP_CORNER, v: [1.2, 1.5, 1], sp: 0, size: [0.6, 0.06, 0.4], c: 8017200, spin: 6, life: 20, bounce: 0.25 })
      ),
      after(
        3.8,
        screen({ add: { shake: 0.12 } }),
        call2("chips", TOP_PIECE, UP8, 10, 1.3),
        cue("table_part_gone", { part: "top_piece" }),
        repeat(4, debris({ p: [add(TOP_PIECE[0], rnd(-0.2, 0.2)), TOP_PIECE[1], add(TOP_PIECE[2], rnd(-0.1, 0.1))], dir: UP8, cone: 1.2, sp: [1, 2.5], size: [rnd(0.15, 0.3), 0.06, rnd(0.12, 0.25)], c: 7031338, spin: 8, life: 20, bounce: 0.2 })),
        burst("normal", 20, { p: TOP_PIECE, r: 0.2, sp: [0.3, 1], drag: 2, life: [1, 1.8], size: [0.2, 0.35], grow: 3, c0: 8020040, a: 0.4 })
      ),
      after(
        5.3,
        call2("muzzle", "r870", SHOTGUN_FROM, toward(FAR_CORNER, SHOTGUN_FROM)),
        repeat(HOLES, set("holeX", rnd(-0.15, 0.15)), set("holeZ", rnd(-0.1, 0.1)), cue("table_hole", { x: variable("holeX"), z: variable("holeZ") }, HOLE_OBJECT_ID_DRAWS)),
        call2("chips", FAR_CORNER, UP8, 10, 1)
      )
    ]
  };
  var OXYGEN = 1;
  var PUNCTURE_AT = 0.6;
  var JET_SECONDS = 3.4;
  var CLOUD_UNTIL = 7;
  var SHOT_FROM = [0.4, 1.2, 6.4];
  var SHOT_DIRECTION = normalized([-0.5, -0.15, -1]);
  var SCRAPE_DIRECTION2 = normalized([1, 0.4, 0]);
  var jetStrength = variable("jet");
  var isOxygen = eq(PARAM, OXYGEN);
  var PRESSURE_CYLINDERS = {
    id: "pressure_cylinders",
    pageId: "pressao",
    team: "destruction",
    params: { id: "cylinder", options: ["extinguisher", "oxygen"], default: 0 },
    budget: { particles: 250 },
    loop: 7,
    view: { eye: [1.6, 1.5, 6.4], target: [-1.6, 0.4, 2.4] },
    props: ["cylinder"],
    setup: [cue("zombie_visible", { index: -1, visible: false }), cue("work_light", { intensity: 2.2 }), behavior("cylinder", "choose", { oxygen: isOxygen }), cue("cylinder_visible", { oxygen: isOxygen })],
    timeline: [
      after(
        PUNCTURE_AT,
        call2("muzzle", "glock", SHOT_FROM, SHOT_DIRECTION),
        screen({ add: { shake: 0.1 } }),
        behavior("cylinder", "puncture"),
        when(isOxygen, [call2("spark_at", [SPOT[0], 1.3, SPOT[2]], UP8, 20, 1.2)])
      )
    ],
    tick: [
      when(query("cylinder", "live"), [
        set("jet", clamp(sub(1, div(sub(TIME, PUNCTURE_AT), JET_SECONDS)), 0, 1)),
        behavior("cylinder", "step", { dt: DELTA, t: TIME }),
        when(not(isOxygen), [
          when(gt(jetStrength, 0), [
            emit("jet", "normal", 60, { p: query("cylinder", "tip"), dir: query("cylinder", "direction"), cone: 0.3, sp: [3, 6], drag: 2.5, life: [2, 3.5], size: [0.15, 0.3], grow: 6, c0: 15658730, c1: 12567496, a: 0.45, g: -0.05, fi: 0.05 })
          ]),
          when(lt(TIME, CLOUD_UNTIL), [
            emit("cloud", "normal", 4, { p: [SPOT[0], 0.6, SPOT[2]], r: 2.5, flat: true, sp: [0.05, 0.2], life: [3, 5], size: [1.5, 2.5], grow: 1.3, c0: 14869214, a: mul(0.18, min(1, sub(TIME, PUNCTURE_AT))), fi: 0.3 })
          ])
        ], [
          when(gt(jetStrength, 0), [
            emit("jet", "normal", 50, { p: query("cylinder", "back"), dir: [1, 0, 0], cone: 0.25, sp: [2, 4], drag: 3, life: [0.5, 0.9], size: [0.1, 0.2], grow: 4, c0: 14542574, a: 0.2 })
          ]),
          when(gt(abs(query("cylinder", "speed_x")), 0.5), [
            emit("scr", "streak", 120, { p: [vx(query("cylinder", "position")), 0.03, vz(query("cylinder", "position"))], dir: SCRAPE_DIRECTION2, cone: 0.6, sp: [2, 6], v: [mul(query("cylinder", "speed_x"), 0.5), 0, 0], life: [0.2, 0.45], len: 0.02, c0: 16773312, c1: 16732176, g: 9.8, gnd: 2 })
          ])
        ])
      ])
    ]
  };
  var WINDOWS = [[4.6, 5, -4.48], [-1.6, 5, -4.48]];
  var BUILDING_FIRE = {
    id: "building_fire",
    pageId: "incendio",
    team: "world",
    budget: { particles: 600, lights: 2 },
    loop: 0,
    view: { eye: [3, 2.4, 6.5], target: [1.5, 4, -4] },
    setup: [cue("zombie_visible", { index: -1, visible: false })],
    timeline: [],
    tick: [
      repeat(
        WINDOWS.length,
        call2("fire_emit", concat("w", INDEX), vadd(pick(WINDOWS, INDEX), [0, 0.55, 0.12]), 0.55, 1.1, { dir: normalized([0, 1, 0.35]), wind: [0.9, 0, 0], smoke: 22, smokeAlpha: 0.5 }),
        when(eq(INDEX, 0), [fireLight(0, vadd(pick(WINDOWS, INDEX), [0, 0, 1.4]), 3, add(TIME, INDEX))], [fireLight(1, vadd(pick(WINDOWS, INDEX), [0, 0, 1.4]), 3, add(TIME, INDEX))])
      )
    ]
  };
  var SPOTS_X = [-3, 1, 5];
  var SPOTS_Z = [-1, -2.4, 0.4];
  var FOG_AND_ASH = {
    id: "fog_and_ash",
    pageId: "neblina",
    team: "world",
    budget: { particles: 120, lights: 1 },
    loop: 0,
    view: { eye: [3, 1.8, 7.5], target: [-3, 1.2, -1] },
    setup: [
      cue("fog", { density: 0.075 }),
      cue("lamp_cone", { visible: true }),
      cue("zombie_visible", { index: -1, visible: false }),
      repeat(
        SPOTS_X.length,
        set("turn", rnd(-0.6, 0.6)),
        behavior("walkers", "place", { index: INDEX, x: pick(SPOTS_X, INDEX), z: pick(SPOTS_Z, INDEX), facing: variable("turn") })
      )
    ],
    timeline: [],
    tick: [
      emit("fog", "normal", 5, { p: [rnd(-14, 10), rnd(0.2, 1.1), rnd(-3, 8)], v: [rnd(0.15, 0.35), 0, rnd(-0.05, 0.05)], sp: 0, life: [9, 13], size: [3, 5], grow: 1.4, c0: 8227488, a: 0.13, fi: 0.35 }),
      emit("ash", "normal", 14, { p: [rnd(-10, 8), rnd(4, 6), rnd(-3, 7)], v: [rnd(0.1, 0.4), -0.35, rnd(-0.1, 0.1)], sp: [0.05, 0.15], life: [8, 12], size: [0.025, 0.04], c0: 10525328, a: 0.75, fi: 0.1, gnd: 1 })
    ]
  };
  var RAIN_CAPACITY = 4e3;
  var FALL_SPEED = 15;
  var WIND_PER_FALL = 0.07;
  var STREAK_SLANT = 0.04;
  var STREAK_LENGTH = 0.6;
  var BOX_X = [-15, 15];
  var BOX_Z = [-6, 16];
  var START_HEIGHT = [0, 16];
  var REENTRY_HEIGHT = [14, 17];
  var SPLASH_CHANCE = 0.35;
  var SPLASH_RANGE = 12;
  var SPRITE_CHANCE = 0.5;
  var UP9 = [0, 1, 0];
  var WORKSHOP_PUDDLES = [
    [-1.5, 2.2, 1.6, 0.9],
    [3, 3.6, 1.1, 0.7],
    [-6, 3.2, 1.3, 0.8],
    [1.4, -2.2, 0.9, 0.5]
  ];
  var inPuddle = (puddles, x, z) => puddles.some((p) => ((x - p[0]) / p[2]) ** 2 + ((z - p[1]) / p[3]) ** 2 < 1);
  var RainField = class {
    constructor(engine) {
      __publicField(this, "engine", engine);
      __publicField(this, "positions", new Float32Array(RAIN_CAPACITY * 6));
      __publicField(this, "count", 0);
      __publicField(this, "wind", 1);
      __publicField(this, "on", false);
      __publicField(this, "centerX", 0);
      __publicField(this, "centerZ", 0);
      __publicField(this, "puddles", WORKSHOP_PUDDLES);
      __publicField(this, "puddleAt");
      __publicField(this, "coverTopAt");
    }
    /** `initRain` (W321): `count` streaks (thinned by the quality), each drawn at a random place in the box. */
    init(count, wind) {
      const { random } = this.engine;
      this.count = Math.min(RAIN_CAPACITY, Math.round(count * this.engine.context.quality.mult));
      this.wind = wind;
      this.on = true;
      for (let index = 0; index < this.count; index++) {
        const offset = index * 6;
        const x = random.between(BOX_X[0], BOX_X[1]);
        const y = random.between(START_HEIGHT[0], START_HEIGHT[1]);
        const z = random.between(BOX_Z[0], BOX_Z[1]);
        this.set(offset, x, y, z);
      }
    }
    /**
     * What a game does with the field every frame: the box follows the camera (`centerX`, `centerZ`), the streaks thin or thicken to `count` (a new streak
     * starts at a random place of the box, as `init` draws it) and the wind slants them. The golden never calls it.
     */
    drive(count, wind, centerX, centerZ) {
      const { random } = this.engine;
      const target = Math.max(0, Math.min(RAIN_CAPACITY, Math.round(count * this.engine.context.quality.mult)));
      this.wind = wind;
      this.centerX = centerX;
      this.centerZ = centerZ;
      this.on = target > 0;
      for (let index = this.count; index < target; index++) {
        this.set(index * 6, random.between(BOX_X[0], BOX_X[1]) + centerX, random.between(START_HEIGHT[0], START_HEIGHT[1]), random.between(BOX_Z[0], BOX_Z[1]) + centerZ);
      }
      this.count = target;
    }
    /** `updateRain` (W322-329). `camera` is where the eye is; `splash` lets the drops that land leave a splash. */
    update(dt, splash, camera2) {
      if (!this.on) return;
      const { random, context } = this.engine;
      const positions = this.positions;
      const fall = FALL_SPEED * dt;
      const slant = this.wind * fall * WIND_PER_FALL;
      const reach = SPLASH_RANGE / (1 + context.quality.level);
      for (let index = 0; index < this.count; index++) {
        const o = index * 6;
        positions[o] += slant;
        positions[o + 3] += slant;
        positions[o + 1] -= fall;
        positions[o + 4] -= fall;
        if (this.coverTopAt) {
          const top = this.coverTopAt(positions[o], positions[o + 2]);
          if (top !== void 0 && positions[o + 4] < top) {
            this.restart(o);
            continue;
          }
        }
        const ground = context.groundAt(positions[o], positions[o + 2]);
        if (positions[o + 4] < ground) {
          const x = positions[o];
          const z = positions[o + 2];
          if (splash && random.next() < SPLASH_CHANCE) {
            const distance = Math.hypot(x - camera2[0], z - camera2[2]);
            if (distance < reach) {
              if (random.next() < SPRITE_CHANCE) {
                this.engine.spawn("normal", { p: [x, ground + 0.01, z], dir: UP9, cone: 0.6, sp: [0.6, 1.3], life: [0.18, 0.3], size: 0.035, c0: 12110044, a: 0.6, g: 9.8, fi: 0 });
              }
              if (this.puddleAt ? this.puddleAt(x, z) : inPuddle(this.puddles, x, z)) {
                this.engine.ring([[x, ground + 0.012, z], 0.01, random.between(0.12, 0.25), random.between(0.4, 0.6), 6978192]);
              }
            }
          }
          this.restart(o);
        }
      }
    }
    /** `rain.visible = false; RN.on = false` (W440): the field stops; the streaks stay where they were. */
    clear() {
      this.on = false;
    }
    restart(offset) {
      const { random } = this.engine;
      const nx = random.between(BOX_X[0], BOX_X[1]) + this.centerX;
      const ny = random.between(REENTRY_HEIGHT[0], REENTRY_HEIGHT[1]);
      const nz = random.between(BOX_Z[0], BOX_Z[1]) + this.centerZ;
      this.set(offset, nx, ny, nz);
    }
    set(offset, x, y, z) {
      const positions = this.positions;
      positions[offset] = x;
      positions[offset + 1] = y;
      positions[offset + 2] = z;
      positions[offset + 3] = x + this.wind * STREAK_SLANT;
      positions[offset + 4] = y - STREAK_LENGTH;
      positions[offset + 5] = z;
    }
  };
  var DROPS = [900, 2200, 4e3];
  var SLANT = [0.3, 1.2, 4.5];
  var STORM = 2;
  var FLASH_STEPS = ite(lt(variable("flash"), 0.08), 1, ite(lt(variable("flash"), 0.16), 0.2, ite(lt(variable("flash"), 0.26), 0.8, 0)));
  var RAIN_AND_PUDDLES = {
    id: "rain_and_puddles",
    pageId: "chuva",
    team: "world",
    params: { id: "intensity", options: ["drizzle", "rain", "storm"], default: 1 },
    budget: { particles: 4e3, decals: 4 },
    loop: 0,
    view: { eye: [2, 2, 7], target: [-1, 0.6, 1] },
    setup: [
      cue("lamp_cone", { visible: true }),
      ...WORKSHOP_PUDDLES.map(([x, z, radiusX, radiusZ]) => decal(x, 0, z, radiusX * 2, 790550, { grow: 0, life: 1e6, ar: radiusZ / radiusX }))
    ],
    timeline: [
      behavior("rain", "init", { count: ite(eq(PARAM, 0), DROPS[0], ite(eq(PARAM, 1), DROPS[1], DROPS[2])), wind: ite(eq(PARAM, 0), SLANT[0], ite(eq(PARAM, 1), SLANT[1], SLANT[2])) }),
      set("nextStrike", rnd(2, 4)),
      set("flash", -1)
    ],
    tick: [
      behavior("rain", "update", { dt: DELTA, splash: gt(PARAM, 0) }),
      when(eq(PARAM, STORM), [
        when(gt(TIME, variable("nextStrike")), [set("nextStrike", add(TIME, rnd(3.5, 6))), set("flash", 0)]),
        when(ge(variable("flash"), 0), [
          set("flash", add(variable("flash"), DELTA)),
          set("light", FLASH_STEPS),
          cue("lightning", { intensity: variable("light") }),
          screen({ max: { white: mul(variable("light"), 0.12) } }),
          when(gt(variable("flash"), 0.4), [set("flash", -1), cue("lightning", { intensity: 0 })])
        ]),
        emit("sheet", "normal", 2.5, { p: [-12, 2.5, rnd(-1, 8)], box: [0, 2, 0], v: [7, -0.5, 0], sp: 0, life: [3, 4], size: [3, 5], grow: 1.3, c0: 9083568, a: 0.06, fi: 0.3 })
      ])
    ]
  };
  var CAR_ORIGIN2 = [5.6, 0, 0.8];
  var CAR_ROTATION2 = [0, -0.4, 0];
  var carPoint = (x, y, z) => localToWorld(CAR_ORIGIN2, CAR_ROTATION2, [x, y, z]);
  var carDirection = (from, to) => normalized([to[0] - from[0], to[1] - from[1], to[2] - from[2]]);
  var BEAM_FROM = carPoint(0, 0.74, 2.15);
  var BEAM_DIRECTION = carDirection(BEAM_FROM, carPoint(0, 0.74, 3.15));
  var BEAM_SIDE = [BEAM_DIRECTION[2], 0, -BEAM_DIRECTION[0]];
  var WALKERS = 6;
  var WALK_SPEED2 = 0.7;
  var DROPS2 = 1800;
  var SLANT2 = 0.8;
  var startWalking = [
    set("spot", query("car", "point", rnd(-2, 2), 0, rnd(8, 18))),
    set("goal", query("car", "point", rnd(-0.6, 0.6), 0, 2.6)),
    behavior("walkers", "place", { index: INDEX, x: pick(variable("spot"), 0), z: pick(variable("spot"), 2), facing: 0 }),
    behavior("walkers", "walk", { index: INDEX, to: variable("goal"), speed: WALK_SPEED2 })
  ];
  var HEADLIGHTS_IN_RAIN = {
    id: "headlights_in_rain",
    pageId: "farol",
    team: "vehicles",
    budget: { particles: 600, lights: 2 },
    loop: 0,
    view: { eye: [-2.5, 2, 5.5], target: [4, 1, 6] },
    setup: [
      cue("fog", { density: 0.05 }),
      cue("headlights", { on: true, intensity: 2.4, color: 16773584 }),
      behavior("rain", "init", { count: DROPS2, wind: SLANT2 }),
      repeat(WALKERS, ...startWalking)
    ],
    timeline: [],
    tick: [
      behavior("rain", "update", { dt: DELTA, splash: true }),
      emit(
        "lit",
        "streak",
        600,
        local(
          "depth",
          rnd(1, 13),
          local(
            "spread",
            mul(variable("depth"), 0.33, sqrt(rand())),
            local(
              "turn",
              rnd(0, 6.283),
              local("base", vadd(BEAM_FROM, vscale(BEAM_DIRECTION, variable("depth")), vscale(BEAM_SIDE, mul(cos(variable("turn")), variable("spread")))), {
                p: vwith(variable("base"), 1, add(vy(variable("base")), mul(sin(variable("turn")), variable("spread"), 0.6))),
                v: [0.8, -14, 0],
                sp: 0,
                life: 0.06,
                len: 0.035,
                c0: 13622512,
                a: 0.9
              })
            )
          )
        )
      ),
      repeat(WALKERS, when(not(query("walkers", "is_walking", INDEX)), startWalking))
    ]
  };
  var YAW = -Math.PI / 2;
  var COS = Math.cos(YAW);
  var SIN = Math.sin(YAW);
  var START_X = 10;
  var SPEED3 = 2.4;
  var contactX = (carX) => add(COS * 0.6, 0 * 0.06, SIN * 2.15, carX);
  var contactZ = add(-SIN * 0.6, 0 * 0.06, COS * 2.15, 1.5);
  var BACKWARD = normalized([1, 0.35, 0]);
  var SCRAPING_SPARKS = {
    id: "scraping_sparks",
    pageId: "faisca",
    team: "vehicles",
    budget: { particles: 200, lights: 1 },
    loop: 4.4,
    view: { eye: [2, 1.6, 5.5], target: [3, 0.3, 1.5] },
    setup: [cue("zombie_visible", { index: -1, visible: false }), cue("car_pose", { x: START_X, z: 1.5, yaw: YAW })],
    timeline: [],
    tick: [
      set("carX", sub(START_X, mul(TIME, SPEED3))),
      set("contact", [contactX(variable("carX")), 0.04, contactZ]),
      cue("car_pose", { x: variable("carX"), z: 1.5, yaw: YAW }),
      emit("sp", "streak", 200, { p: variable("contact"), dir: BACKWARD, cone: 0.55, sp: [3, 8], v: [-2.4, 0, 0], life: [0.2, 0.5], len: 0.02, c0: 16773312, c1: 16732176, g: 9.8, gnd: 2 }),
      emit("gl", "add", 40, { p: variable("contact"), r: 0.05, size: [0.08, 0.16], life: 0.05, c0: 16767136, fi: 0 }),
      when(lt(rand(), mul(DELTA, 14)), [decal(vx(variable("contact")), 0, add(vz(variable("contact")), rnd(-0.05, 0.05)), 0.12, 657930, { grow: 0, life: 60, ar: 0.25 })]),
      fireLight(0, [vx(variable("contact")), 0.34, vz(variable("contact"))], 1.6, mul(TIME, 3))
    ]
  };
  var HOOD = carPoint(0, 1.02, 1.4);
  var EXHAUST = carPoint(0.5, 0.3, -2.2);
  var EXHAUST_DIRECTION = carDirection(EXHAUST, carPoint(0.5, 0.3, -3));
  var SPARK_FROM = carPoint(0, 0.7, 2.1);
  var SPARK_DIRECTION2 = carDirection(SPARK_FROM, carPoint(0, 0.9, 3));
  var WORN = 1;
  var BAD = 2;
  var CRITICAL = 3;
  var ENGINE_SMOKE = {
    id: "engine_smoke",
    pageId: "motor",
    team: "vehicles",
    params: { id: "condition", options: ["100", "60", "30", "10"], default: 2 },
    budget: { particles: 120, lights: 1 },
    loop: 0,
    view: { eye: [9.5, 2.6, 5.2], target: [5.2, 0.9, 1.5] },
    timeline: [],
    tick: [
      emit("ex", "normal", ite(eq(PARAM, CRITICAL), 6, 3), { p: EXHAUST, dir: EXHAUST_DIRECTION, cone: 0.3, sp: [0.6, 1.2], drag: 1.2, life: [1, 1.8], size: [0.06, 0.12], grow: 5, c0: ite(gt(PARAM, 1), 5591630, 10132118), a: 0.18, g: -0.2 }),
      when(eq(PARAM, WORN), [
        emit("st", "normal", 14, { p: HOOD, box: [0.4, 0, 0.3], dir: [0, 1, 0], cone: 0.35, sp: [0.5, 1], drag: 0.8, life: [1.4, 2.4], size: [0.15, 0.25], grow: 4, c0: 13159632, a: 0.22, g: -0.3 })
      ]),
      when(eq(PARAM, BAD), [
        emit("st", "normal", 22, { p: HOOD, box: [0.4, 0, 0.3], dir: [0, 1, 0], cone: 0.35, sp: [0.6, 1.2], drag: 0.6, life: [2, 3], size: [0.2, 0.35], grow: 4, c0: 6974056, c1: 3815996, a: 0.4, g: -0.35 }),
        when(lt(rand(), mul(DELTA, 0.8)), [burst("streak", 8, { p: SPARK_FROM, dir: SPARK_DIRECTION2, cone: 0.6, sp: [2, 4], life: 0.3, len: 0.02, c0: 16765056, c1: 16728064, g: 9.8 })])
      ]),
      when(eq(PARAM, CRITICAL), [
        emit("st", "normal", 34, { p: HOOD, box: [0.5, 0, 0.4], dir: [0, 1, 0], cone: 0.3, sp: [0.8, 1.6], drag: 0.4, life: [2.5, 3.8], size: [0.3, 0.5], grow: 4.5, c0: 1841947, c1: 921104, a: 0.6, g: -0.4 }),
        call2("fire_emit", "hood", carPoint(0, 0.8, 2), 0.3, 0.45, { noSmoke: true }),
        fireLight(0, carPoint(0, 1.2, 2.6), 2.2, TIME)
      ], [fireLightOff(0)])
    ]
  };
  var UP10 = [0, 1, 0];
  var BONNET_KG = 15;
  var DOOR_KG = 20;
  var WHEEL_KG = 18;
  var doorVelocity = (side) => {
    const out = carPoint(side * 4, 3, 0.3);
    const centre = carPoint(0, 0, 0.3);
    return [out[0] - centre[0], 3, out[2] - centre[2]];
  };
  var VEHICLE_BOOM = [
    call2("explode", vadd(query("car", "position"), [0, 0.6, 0]), 1.8, 2759188),
    cue("car_burnt"),
    behavior("car", "launch", { rise: 4.5, spin: 0.9 }),
    repeat(scaled(30), debris({ p: vadd(query("car", "position"), [0, 1.3, 0]), dir: UP10, cone: 1.3, sp: [2, 6], size: [0.06, 6e-3, 0.06], c: 11061464, life: 20 })),
    debris({ p: carPoint(0, 1, 1.4), v: [rnd(-1, 1), 9, rnd(-1, 1)], sp: 0, size: [1.6, 0.06, 1.2], c: 3808536, spin: 6, life: 20, bounce: 0.2, mass: BONNET_KG, material: "steel" }),
    ...[-1, 1].map((side) => debris({ p: carPoint(side * 0.95, 0.7, 0.3), v: doorVelocity(side), sp: 0, size: [0.06, 0.7, 1.1], c: 3808536, spin: 5, life: 20, bounce: 0.2, mass: DOOR_KG, material: "steel" })),
    debris({ p: carPoint(0.95, 0.38, 1.35), v: [3, 4, 2], sp: 0, size: [0.3, 0.76, 0.76], c: 1118481, spin: 8, life: 20, bounce: 0.4, mass: WHEEL_KG, material: "rubber" })
  ];
  var TANK = carPoint(-0.6, 0.25, -1.3);
  var TANK_FLOOR = [TANK[0], 0, TANK[2]];
  var POOL = [TANK_FLOOR[0] - 1.2, 0, TANK_FLOOR[2] - 0.6];
  var BOOM_AT = 7.2;
  var HOLE = carPoint(-0.96, 0.6, -1.2);
  var FUEL_LEAK = {
    id: "fuel_leak",
    pageId: "vazamento",
    team: "vehicles",
    budget: { particles: 400, lights: 1 },
    loop: 11,
    view: { eye: [10, 2.4, 4.2], target: [5.6, 0.4, 0] },
    setup: [cue("zombie_visible", { index: -1, visible: false })],
    timeline: [
      decal(POOL[0], 0, POOL[2], 2.2, 2040368, { grow: 3, life: 60, ar: 0.6, fluid: "oil" }),
      after(
        3.4,
        call2("impact", "metal", HOLE, carDirection(HOLE, carPoint(-2, 0.6, -1.2)), 1.5),
        burst("streak", 14, { p: [POOL[0], 0.05, POOL[2]], cone: 1.4, sp: [1, 3], life: 0.3, len: 0.02, c0: 16765056, c1: 16728064, g: 9.8 })
      ),
      after(BOOM_AT, ...VEHICLE_BOOM)
    ],
    tick: [
      when(lt(TIME, BOOM_AT), [
        emit("drip", "normal", 12, { p: TANK, box: [0.05, 0, 0.05], sp: 0, life: 1, size: 0.03, c0: 5921402, a: 0.9, g: 9.8, fi: 0, gnd: 1 })
      ]),
      when(and(gt(TIME, 3.5), lt(TIME, BOOM_AT)), [
        set("spread", clamp(div(sub(TIME, 3.5), 2.5), 0, 1)),
        set("front", vlerp(POOL, TANK_FLOOR, mul(variable("spread"), 0.8))),
        call2("fire_emit", "vz", variable("front"), add(0.6, mul(variable("spread"), 0.4)), 1.1, { smoke: 14 }),
        call2("fire_emit", "vz2", POOL, 0.7, 0.8, { smoke: 6 }),
        fireLight(0, vadd(variable("front"), [0, 1, 0]), 3, TIME)
      ]),
      when(ge(TIME, BOOM_AT), [
        call2("fire_emit", "wr", vadd(query("car", "position"), [0, 0.9, 0]), 0.8, 1.4, { smoke: 18, smokeAlpha: 0.55 }),
        fireLight(0, vadd(query("car", "position"), [0, 1.6, 0]), 3.4, TIME),
        behavior("car", "step", { dt: DELTA })
      ])
    ]
  };
  var FUEL_LEAK_ONLY = {
    id: "fuel_leak_only",
    pageId: "vazamento",
    team: "vehicles",
    budget: { particles: 200, lights: 0 },
    loop: 11,
    view: FUEL_LEAK.view,
    setup: FUEL_LEAK.setup,
    timeline: [decal(POOL[0], 0, POOL[2], 2.2, 2040368, { grow: 3, life: 60, ar: 0.6, fluid: "oil" })],
    tick: [emit("drip", "normal", 12, { p: TANK, box: [0.05, 0, 0.05], sp: 0, life: 1, size: 0.03, c0: 5921402, a: 0.9, g: 9.8, fi: 0, gnd: 1 })]
  };
  var CAR_EXPLOSION = {
    id: "car_explosion",
    pageId: "explosao",
    team: "vehicles",
    lab: "car_fuel_tank",
    budget: { particles: 600, debris: 34, lights: 1 },
    loop: 10,
    view: { eye: [12, 4.2, 8], target: [5.6, 1, 0.8] },
    props: ["car"],
    setup: [cue("zombie_visible", { index: -1, visible: false })],
    timeline: [after(0.4, ...VEHICLE_BOOM)],
    tick: [
      when(gt(TIME, 0.5), [
        call2("fire_emit", "wr", vadd(query("car", "position"), [0, 0.9, 0]), 0.8, 1.4, { smoke: 18, smokeAlpha: 0.55 }),
        fireLight(0, vadd(query("car", "position"), [0, 1.6, 0]), 3.4, TIME)
      ]),
      behavior("car", "step", { dt: DELTA })
    ]
  };
  var HITS2 = [[90, 40], [170, 60], [120, 75], [60, 50]];
  var HIT_X2 = HITS2.map(([x]) => x);
  var HIT_Y2 = HITS2.map(([, y]) => y);
  var ZOMBIE = carPoint(0, 0, 3.1);
  var CAR_YAW = -0.4;
  var WINDSHIELD = {
    id: "windshield",
    pageId: "parabrisa",
    team: "vehicles",
    budget: { particles: 6, decals: 1 },
    loop: 5.8,
    setup: [
      cue("zombie_visible", { index: -1, visible: false }),
      behavior("walkers", "place", { index: 0, x: ZOMBIE[0], z: ZOMBIE[2], facing: CAR_YAW + Math.PI }),
      camera(carPoint(-0.3, 1.35, -0.2), carPoint(0, 1.2, 2.2), true)
    ],
    timeline: [
      repeat(
        HITS2.length,
        after(
          add(0.6, mul(INDEX, 0.85)),
          cue("zombie_swing", { index: 0, side: mod(INDEX, 2) }),
          after(
            add(0.6, mul(INDEX, 0.85), 0.15),
            behavior("cracks", "crack", { x: pick(HIT_X2, INDEX), y: pick(HIT_Y2, INDEX), big: gt(INDEX, 1) }),
            when(or(eq(INDEX, 1), eq(INDEX, 3)), [behavior("cracks", "blood_streaks", { x: pick(HIT_X2, INDEX), y: pick(HIT_Y2, INDEX) })]),
            screen({ add: { shake: 0.18 } }),
            burst("add", 6, { p: carPoint(-0.1, 1.25, 0.75), box: [0.4, 0.1, 0.05], size: [0.01, 0.03], life: [0.2, 0.5], c0: 16777215, a: 0.8, fi: 0.2 }),
            cue("windshield_stage", { stage: add(INDEX, 1) })
          )
        )
      )
    ]
  };
  var FRESH_BLOOD3 = 9046538;
  var BEAT_RATE = 1.9;
  var blow2 = (side) => [
    cue("zombie_swing", { index: -1, side }),
    after(
      add(TIME, 0.18),
      screen({ set: side === 0 ? { dirL: 1 } : { dirR: 1 }, add: { shake: 0.3 } }),
      repeat(4, lens(side === 0 ? rnd(0.05, 0.3) : rnd(0.7, 0.95), rnd(0.3, 0.8), rnd(0.02, 0.05), "110,8,8", 0.8)),
      burst("normal", 12, { p: [0, 1.4, 0.9], dir: [0, 0.2, 1], cone: 0.6, sp: [1, 2], life: 1, size: [0.03, 0.05], c0: FRESH_BLOOD3, g: 9.8, fi: 0, gnd: 3, ds: [0.05, 0.1] })
    )
  ];
  var DAMAGE_AND_BITE = {
    id: "damage_and_bite",
    pageId: "dano",
    team: "screen",
    budget: {},
    loop: 5.6,
    view: { eye: [0, 1.6, 1.7], target: [0, 1.5, 0] },
    timeline: [
      after(0.3, ...blow2(0)),
      after(1.6, ...blow2(1)),
      after(3, cue("zombie_lunge", { z: 0.45 })),
      after(
        3.15,
        screen({ set: { red: 1, desat: 0.9 }, add: { shake: 0.6 } }),
        cue("bite", { infection: 1 }),
        repeat(7, lens(rnd(0.2, 0.8), rnd(0.2, 0.7), rnd(0.04, 0.1), "100,6,6", 1))
      )
    ],
    tick: [
      when(and(gt(TIME, 3.2), lt(TIME, 5.4)), [when(lt(mod(mul(TIME, BEAT_RATE), 1), mul(DELTA, BEAT_RATE)), [screen({ set: { beat: 1 } })])])
    ]
  };
  var MALAISE = 0;
  var FEVER = 1;
  var DELIRIUM = 2;
  var LAST_HOURS = 3;
  var GHOSTS = [[-3, -1.8], [3.5, -2.4], [-6, 1.5]];
  var INFECTION_PHASES = {
    id: "infection_phases",
    pageId: "infeccao",
    team: "screen",
    params: { id: "phase", options: ["malaise", "fever", "delirium", "last_hours"], default: 1 },
    budget: { particles: 10 },
    loop: 0,
    view: { eye: [2, 1.7, 7], target: [0, 1.2, -1] },
    setup: [
      cue("zombie_visible", { index: -1, visible: false }),
      ...GHOSTS.map(([x, z], index) => cue("ghost_place", { index, x, z, turn: rnd(-0.4, 0.4) }))
    ],
    timeline: [set("nextCough", 2)],
    tick: [
      when(eq(PARAM, MALAISE), [post({ desat: 0.25, tunnel: add(0.15, mul(0.12, sin(mul(TIME, 1.2)))), blur: mul(0.3, max(0, sin(mul(TIME, 0.7)))) })]),
      when(eq(PARAM, FEVER), [
        post({ cold: add(0.8, mul(0.15, sin(mul(TIME, 2)))), blur: add(0.6, mul(0.6, sin(mul(TIME, 1.6)))), desat: 0.3 }),
        when(gt(TIME, variable("nextCough")), [
          set("nextCough", add(TIME, rnd(3, 5))),
          screen({ add: { shake: 0.25 } }),
          burst("normal", 10, { p: vadd(CAMERA_POSITION, cameraForward([0, -0.15, -0.6])), dir: cameraForward([0, 0, -1]), cone: 0.4, sp: [0.6, 1.2], drag: 1.5, life: 1.2, size: [0.05, 0.1], grow: 5, c0: 14673646, a: 0.2 })
        ])
      ]),
      when(eq(PARAM, DELIRIUM), [
        post({ chroma: add(2, mul(3, add(0.5, mul(0.5, sin(mul(TIME, 1.7)))))), hue: mul(22, sin(mul(TIME, 0.6))), tunnel: 0.3, desat: 0.15 }),
        repeat(GHOSTS.length, cue("ghost_visible", { index: INDEX, visible: gt(sin(add(mul(TIME, add(1.3, mul(INDEX, 0.7))), mul(INDEX, 2))), 0.6) })),
        when(lt(rand(), mul(DELTA, 0.3)), [screen({ set: { white: 0.12 } })])
      ]),
      when(eq(PARAM, LAST_HOURS), [
        post({ desat: 0.85, tintAlpha: 0.22, tintColor: "70,110,40", tunnel: 0.55, blur: 1.2 }),
        when(lt(mod(mul(TIME, 2.2), 1), mul(DELTA, 2.2)), [screen({ set: { beat: 1 }, add: { shake: 0.05 } })])
      ])
    ]
  };
  var WALKERS2 = 6;
  var NEAR = 9;
  var RANGE = 7;
  var RESTING_BPM = 70;
  var BPM_RISE = 80;
  var walkerPoint = [query("walkers", "x", INDEX), 0, query("walkers", "z", INDEX)];
  var PANIC = {
    id: "panic",
    pageId: "panico",
    team: "screen",
    budget: {},
    loop: 8,
    view: { eye: [0, 1.65, 6], target: [0, 1.3, -2] },
    setup: [
      cue("zombie_visible", { index: -1, visible: false }),
      repeat(
        WALKERS2,
        set("startX", rnd(-4, 4)),
        set("startZ", sub(rnd(-4, -2), mul(INDEX, 0.6))),
        behavior("walkers", "place", { index: INDEX, x: variable("startX"), z: variable("startZ"), facing: 0 }),
        behavior("walkers", "walk", { index: INDEX, to: [rnd(-1.2, 1.2), 0, 5], speed: ite(eq(mod(INDEX, 3), 1), 1.6, 0.7) })
      )
    ],
    timeline: [],
    tick: [
      set("nearest", 99),
      repeat(WALKERS2, set("nearest", min(variable("nearest"), vdist(walkerPoint, CAMERA_POSITION)))),
      set("fear", clamp(div(sub(NEAR, variable("nearest")), RANGE), 0, 1)),
      set("bpm", add(RESTING_BPM, mul(BPM_RISE, variable("fear")))),
      when(lt(mod(div(mul(TIME, variable("bpm")), 60), 1), div(mul(DELTA, variable("bpm")), 60)), [screen({ set: { beat: add(0.4, mul(0.6, variable("fear"))) } })]),
      post({ tunnel: add(0.1, mul(0.65, variable("fear"))), desat: mul(0.45, variable("fear")) }),
      set("tremor", add(0.012, mul(0.035, variable("fear"))))
    ]
  };
  var BLOATER_BLINDNESS = {
    id: "bloater_blindness",
    pageId: "cegueira",
    team: "screen",
    budget: { particles: 30 },
    loop: 7.5,
    view: { eye: [0, 1.6, 2.6], target: [0, 1.3, 0] },
    setup: [cue("bloater_pose", { eyes: 6283402, skin: 7043666, belly: [1.4, 1.25, 1.6] })],
    timeline: [
      after(
        0.7,
        cue("zombie_visible", { index: -1, visible: false }),
        screen({ set: { gas: 1 }, add: { shake: 0.3 } }),
        burst("normal", 30, { p: [0, 1.3, 0.8], r: 0.6, sp: [0.5, 2], drag: 2, life: [3, 5], size: [0.8, 1.6], grow: 1.6, c0: 7309884, c1: 3885606, a: 0.3, fi: 0.05 }),
        repeat(8, lens(rnd(0.15, 0.85), rnd(0.15, 0.7), rnd(0.03, 0.08), "110,150,50", 0.9))
      ),
      after(2, screen({ add: { shake: 0.2 } })),
      after(3.4, screen({ add: { shake: 0.2 } }))
    ]
  };
  var FIRE = [-1.4, 0.1, 3];
  var CAMPFIRE = {
    id: "campfire",
    pageId: "fogueira",
    team: "screen",
    budget: { particles: 120, lights: 1 },
    loop: 0,
    view: { eye: [1.4, 1.6, 6.4], target: [-1.4, 0.6, 3] },
    setup: [cue("zombie_visible", { index: -1, visible: false }), cue("survivor_pose", { x: -2.6, z: 3.6, turn: 2.2 })],
    timeline: [],
    tick: [
      call2("fire_emit", "camp", FIRE, 0.25, 0.55, { smoke: 8, smokeColor: 4867650, smokeAlpha: 0.25 }),
      fireLight(0, [FIRE[0], FIRE[1] + 0.8, FIRE[2]], 2.4, TIME)
    ]
  };
  var FACING3 = 0.5;
  var MOUTH = [Math.sin(FACING3) * 0.2 + -1.6, 1.68, Math.cos(FACING3) * 0.2 + 1.8];
  var BREATH = normalized([Math.sin(FACING3), -0.15, Math.cos(FACING3)]);
  var BREATH_EVERY = 2.4;
  var COUGH_EVERY = 6.5;
  var puff = (strength) => burst("normal", 8 * strength, { p: MOUTH, dir: BREATH, cone: 0.35, sp: [0.5, 1.1 * strength], drag: 1.6, life: [1.2, 1.8], size: [0.05, 0.09], grow: 6, c0: 14673646, a: 0.22, g: -0.1 });
  var COUGH_AND_BREATH = {
    id: "cough_and_breath",
    pageId: "tosse",
    team: "screen",
    budget: { particles: 40, lights: 1 },
    loop: 0,
    view: { eye: [2.4, 1.8, 6.5], target: [-1.4, 1.3, 1.6] },
    setup: [cue("zombie_visible", { index: -1, visible: false }), cue("survivor_pose", { x: -1.6, z: 1.8, turn: FACING3 }), cue("torch", { on: true })],
    timeline: [set("nextBreath", 0.5), set("nextCough", 3)],
    tick: [
      when(gt(TIME, variable("nextBreath")), [set("nextBreath", add(TIME, BREATH_EVERY)), puff(1)]),
      when(gt(TIME, variable("nextCough")), [
        set("nextCough", add(TIME, COUGH_EVERY)),
        ...[0, 0.25, 0.5].map((delay) => after(add(TIME, delay), puff(1.6), cue("survivor_jolt", { tilt: 0.25 })))
      ])
    ]
  };
  var ORIGIN = [0, 0, 0];
  var WET = 5899271;
  var DARK = 2490627;
  var BLOOD_GRAVITY = 9.8;
  var scattered = (along2, spread) => vadd(along2, [rnd(-spread, spread), rnd(-spread, spread), rnd(-spread, spread)]);
  var BLOOD_SHOT_EFFECTS = [
    {
      id: "blood_shot_in",
      pageId: "event:blood_shot_in",
      team: "weapons",
      budget: { particles: 60, decals: 3 },
      loop: 2,
      timeline: [
        burst("normal", scaled(4), { p: ORIGIN, dir: NORMAL, cone: 0.7, sp: [0.2, 0.7], drag: 5, life: [0.1, 0.18], size: [0.022, 0.036], grow: 3, c0: WET, c1: DARK, a: 0.5, fi: 0 }),
        burst("normal", scaled(26), { p: ORIGIN, dir: NORMAL, cone: 0.75, sp: [0.6, 2.6], drag: 1.2, life: [0.18, 0.45], size: [6e-3, 0.013], c0: WET, c1: DARK, a: 0.95, g: BLOOD_GRAVITY, fi: 0, gnd: 1 }),
        repeat(scaled(4), burst("normal", 5, local("way", scattered(NORMAL, 0.6), { p: ORIGIN, dir: variable("way"), cone: 0.03, sp: [0.8, 2.2], life: [0.5, 0.75], size: [6e-3, 0.013], c0: WET, c1: DARK, a: 0.95, g: BLOOD_GRAVITY, fi: 0, gnd: 1 }))),
        burst("normal", scaled(3), { p: ORIGIN, dir: NORMAL, cone: 0.8, sp: [0.3, 1.2], life: [0.9, 1.3], size: [8e-3, 0.014], c0: WET, c1: DARK, a: 0.97, g: BLOOD_GRAVITY, fi: 0, gnd: 3, ds: [8e-3, 0.02] })
      ]
    },
    {
      id: "blood_shot_out",
      pageId: "event:blood_shot_out",
      team: "weapons",
      budget: { particles: 190, decals: 12 },
      loop: 2.5,
      timeline: [
        burst("normal", scaled(12), { p: ORIGIN, dir: vneg(NORMAL), cone: 0.4, sp: [1, 4], drag: 5, life: [0.18, 0.38], size: [0.03, 0.055], grow: 3.5, c0: WET, c1: DARK, a: 0.5, fi: 0 }),
        burst("normal", scaled(75), { p: ORIGIN, dir: vneg(NORMAL), cone: 0.42, sp: [1.5, 7], drag: 1.4, life: [0.3, 0.8], size: [6e-3, 0.015], c0: WET, c1: DARK, a: 0.95, g: BLOOD_GRAVITY, fi: 0, gnd: 1 }),
        repeat(scaled(9), burst("normal", 7, local("way", scattered(vneg(NORMAL), 0.3), { p: ORIGIN, dir: variable("way"), cone: 0.02, sp: [2.6, 5.4], life: [0.8, 1.3], size: [0.011, 0.024], c0: WET, c1: DARK, a: 0.97, g: BLOOD_GRAVITY, fi: 0, gnd: 1 }))),
        burst("normal", scaled(9), { p: ORIGIN, dir: vneg(NORMAL), cone: 0.35, sp: [2.2, 5], life: [1.2, 1.6], size: [0.012, 0.022], c0: WET, c1: DARK, a: 0.97, g: BLOOD_GRAVITY, fi: 0, gnd: 3, ds: [0.012, 0.045] })
      ]
    }
  ];
  var DEBRIS_EFFECT_FAMILIES = ["wood", "masonry", "glass", "metal", "soft", "soil"];
  var DEBRIS_COLOR_VARIABLE = "debrisColor";
  var DUST_COLOR_VARIABLE = "dustColor";
  var PIECES_DRAWN_VARIABLE = "piecesDrawn";
  var standIns = (...steps) => when(not(variable(PIECES_DRAWN_VARIABLE)), steps);
  var FAMILIES = {
    wood: { debris: 8017200, dust: 10127986, piece: [0.015, 0.015, 0.1], spin: 6, cloud: 0.5, sparks: false, glints: false },
    masonry: { debris: 10197652, dust: 11052187, piece: [0.035, 0.028, 0.035], spin: 4, cloud: 1, sparks: false, glints: false },
    glass: { debris: 11061464, dust: 12572386, piece: [0.04, 4e-3, 0.04], spin: 14, cloud: 0.25, sparks: false, glints: true },
    metal: { debris: 9080726, dust: 9078138, piece: [0.04, 6e-3, 0.03], spin: 8, cloud: 0.15, sparks: true, glints: false },
    soft: { debris: 10130568, dust: 11578014, piece: [0.025, 4e-3, 0.02], spin: 6, cloud: 0.3, sparks: false, glints: false },
    soil: { debris: 8022613, dust: 9075298, piece: [0.03, 0.025, 0.03], spin: 3, cloud: 1, sparks: false, glints: false }
  };
  var ORIGIN2 = [0, 0, 0];
  var FACING4 = [0, 0, 1];
  var UP11 = [0, 1, 0];
  var grow = (piece, factor) => [piece[0] * factor, piece[1] * factor, piece[2] * factor];
  var debrisTone = (look) => or(variable(DEBRIS_COLOR_VARIABLE), look.debris);
  var dustTone = (look) => or(variable(DUST_COLOR_VARIABLE), look.dust);
  var sparks = (look, count) => look.sparks ? [call2("spark_at", ORIGIN2, FACING4, count, 0.9)] : [];
  var glints = (look, count) => look.glints ? [burst("add", count, { p: ORIGIN2, r: 0.2, size: [0.02, 0.05], life: [0.2, 0.5], c0: 16777215, a: 0.9, fi: 0.3 })] : [];
  function stageCrack(family) {
    const look = FAMILIES[family];
    const dust = look.sparks ? [] : [burst("normal", 12, { p: ORIGIN2, box: [0.3, 0.05, 0.02], dir: [0, -0.287, 0.958], cone: 0.6, sp: [0.2, 0.8], drag: 1.5, life: [0.8, 1.4], size: [0.08, 0.16], grow: 3, c0: dustTone(look), a: 0.45, g: 0.4 })];
    return {
      id: `stage_crack_${family}`,
      pageId: `event:stage_crack_${family}`,
      team: "destruction",
      budget: { particles: 16, debris: 6 },
      loop: 2,
      timeline: [
        ...dust,
        ...sparks(look, 8),
        ...glints(look, 4),
        repeat(scaled(look.sparks ? 1 : 4), debris({ p: ORIGIN2, box: [0.15, 0.15, 0.02], dir: [0, 0.287, 0.958], cone: 0.6, sp: [1, 2.5], size: look.piece, k: [0.6, 1.4], spin: look.spin, c: debrisTone(look), life: 12 }))
      ]
    };
  }
  function breachDust(family) {
    const look = FAMILIES[family];
    return {
      id: `breach_dust_${family}`,
      pageId: `event:breach_dust_${family}`,
      team: "destruction",
      budget: { particles: 90, debris: 16 },
      loop: 5,
      timeline: [
        screen({ add: { shake: 0.25 } }),
        ...sparks(look, 14),
        ...glints(look, 20),
        burst("normal", Math.round(30 * look.cloud), { p: ORIGIN2, box: [1.4, 0.8, 0.2], sp: [0.3, 1.2], drag: 1.5, life: [1.5, 2.6], size: [0.4, 0.7], grow: 3, c0: dustTone(look), c1: 4867648, a: 0.45 }),
        standIns(repeat(scaled(16), debris({ p: ORIGIN2, box: [1.3, 0.8, 0.1], sp: [1, 3], size: grow(look.piece, 2.2), k: [0.5, 1.5], spin: look.spin, c: debrisTone(look), life: 20 }))),
        repeat(
          scaled(Math.round(60 * look.cloud)),
          spawn("normal", local("angle", rnd(0, 6.283), {
            p: [rnd(-1.4, 1.4), 0.2, rnd(-0.6, 0.4)],
            dir: vnorm([cos(variable("angle")), 0.3, sin(variable("angle"))]),
            cone: 0.4,
            sp: [0.8, 2.4],
            drag: 1.3,
            life: [2.5, 4.5],
            size: [0.6, 1],
            grow: 3,
            c0: dustTone(look),
            c1: 4867648,
            a: 0.45,
            fi: 0.12
          }))
        )
      ]
    };
  }
  function collapseDust(family) {
    const look = FAMILIES[family];
    return {
      id: `collapse_dust_${family}`,
      pageId: `event:collapse_dust_${family}`,
      team: "destruction",
      budget: { particles: 350, debris: 26 },
      loop: 8,
      timeline: [
        screen({ add: { shake: 0.45 } }),
        ...sparks(look, 20),
        standIns(
          repeat(6, debris({ p: ORIGIN2, box: [2, 0.05, 0.6], v: [rnd(-0.5, 0.5), rnd(-0.5, 0), rnd(0, 0.8)], sp: 0, size: [rnd(0.5, 1.1), look.piece[1] > 0.01 ? 0.25 : 0.03, rnd(0.4, 0.8)], c: debrisTone(look), spin: 3, life: 30, bounce: 0.1 })),
          repeat(scaled(20), debris({ p: ORIGIN2, box: [2.1, 0.1, 0.7], v: [rnd(-1, 1), rnd(-1, 1), rnd(0, 1.5)], sp: 0, size: grow(look.piece, 3.4), k: [0.5, 1.5], spin: look.spin, c: debrisTone(look), life: 30 }))
        ),
        repeat(
          scaled(Math.round(70 * look.cloud)),
          spawn("normal", local("angle", rnd(-0.4, 3.5), {
            p: [rnd(-2, 2), 0.2, rnd(-0.5, 0.5)],
            dir: vnorm([mul(cos(variable("angle")), 0.6), 0.25, sin(variable("angle"))]),
            cone: 0.5,
            sp: [1, 3.2],
            drag: 1.1,
            life: [3, 6],
            size: [0.7, 1.2],
            grow: 3,
            c0: dustTone(look),
            c1: 4867648,
            a: 0.5,
            fi: 0.12
          }))
        )
      ]
    };
  }
  var MASONRY = FAMILIES.masonry;
  var REBAR_EXPOSE = {
    id: "rebar_expose",
    pageId: "event:rebar_expose",
    team: "destruction",
    budget: { particles: 24, debris: 8 },
    loop: 2,
    timeline: [
      repeat(scaled(8), debris({ p: ORIGIN2, dir: UP11, cone: 0.9, sp: [1, 3], size: MASONRY.piece, k: [0.6, 1.4], spin: MASONRY.spin, c: debrisTone(MASONRY), life: 20 })),
      burst("normal", 8, { p: ORIGIN2, dir: UP11, cone: 0.8, sp: [0.3, 1.2], drag: 2, life: [0.8, 1.4], size: [0.08, 0.15], grow: 3, c0: dustTone(MASONRY), a: 0.4 }),
      call2("rust_at", ORIGIN2, 6)
    ]
  };
  var MATERIAL_EVENT_EFFECTS = [
    ...DEBRIS_EFFECT_FAMILIES.flatMap((family) => [stageCrack(family), breachDust(family), collapseDust(family)]),
    REBAR_EXPOSE
  ];
  var ORIGIN3 = [0, 0, 0];
  var FORWARD4 = [0, 0, -1];
  var IMPACT_MATERIALS = ["concrete", "metal", "wood", "glass", "flesh", "water"];
  var impactEffect = (material2) => ({
    id: `impact_${material2}`,
    pageId: `event:impact_${material2}`,
    team: "weapons",
    ...material2 === "flesh" ? { params: { id: "age", options: ["fresh", "recent", "old", "decrepit"], default: 0 } } : {},
    budget: { particles: material2 === "flesh" ? 70 : 40, decals: 1 },
    loop: 2,
    timeline: [call2("impact", material2, ORIGIN3, NORMAL, 1, material2 === "flesh" ? PARAM : 0)]
  });
  var muzzleEffect = (weapon) => ({
    id: `muzzle_${weapon}`,
    pageId: `event:muzzle_${weapon}`,
    team: "weapons",
    budget: { particles: 60, lights: 1 },
    loop: 2.4,
    timeline: [call2("muzzle", weapon, ORIGIN3, FORWARD4)]
  });
  var casingEffect = (id, type) => ({
    id,
    pageId: `event:${id}`,
    team: "weapons",
    budget: { debris: 1 },
    loop: 2,
    timeline: [call2("casing", ORIGIN3, type)]
  });
  var EVENT_EFFECTS = [
    ...IMPACT_MATERIALS.map(impactEffect),
    ...["glock", "ak", "r870", "barrett"].map(muzzleEffect),
    casingEffect("casing_brass", ""),
    casingEffect("casing_shell", "shell"),
    casingEffect("casing_50", "50"),
    {
      // shopfront_glass (W846-855): the pane coming down as shards, the flash of the glints and the pale dust.
      id: "glass_burst",
      pageId: "event:glass_burst",
      team: "destruction",
      budget: { debris: 80, particles: 50 },
      loop: 5,
      timeline: [
        screen({ add: { shake: 0.08 } }),
        repeat(
          scaled(75),
          debris({ p: ORIGIN3, box: [1.25, 0.85, 0.02], v: [rnd(-0.4, 0.4), rnd(-0.5, 0.8), rnd(0.6, 2)], sp: 0, size: [rnd(0.05, 0.18), 6e-3, rnd(0.05, 0.18)], c: 11061464, spin: 14, life: 30, bounce: 0.15 })
        ),
        burst("add", 30, { p: ORIGIN3, box: [1.2, 0.8, 0.05], size: [0.02, 0.05], life: [0.2, 0.6], c0: 16777215, a: 0.9, fi: 0.3 }),
        burst("normal", 20, { p: [0, -0.6, 0.1], box: [1.2, 0.5, 0.1], sp: [0.2, 0.6], drag: 2, life: [0.8, 1.4], size: [0.12, 0.2], grow: 3, c0: 12572386, a: 0.2 })
      ]
    },
    ...MATERIAL_EVENT_EFFECTS,
    ...BLOOD_SHOT_EFFECTS
  ];
  var PI = Math.PI;
  var SMOKE2 = { color: 9079430, width: 10, height: 8, gravity: -0.08, drag: 2.2, growth: 2.1 };
  var DEFAULT_SMOKE = { puffs: 2, radius: 0.01, opacity: 0.14, life: 0.7, drift: 0.2, rise: 0.06, growth: 2.1, flash: 1 };
  var DEFAULT_SPREAD = { drift: 0.1, rise: 0.04, side: 0.06 };
  var FLASH_SECONDS = 0.055;
  var FLASH_RAMP = [0.6, 0.9];
  var FLASH_OPACITY = 0.95;
  var FLAME_COLORS = [16742946, 16760896, 13121050, 16773296];
  var FLAME_ADDITIVE = 3;
  var ORIGIN4 = [0, 0, 0];
  var SIZE = variable("size");
  var FLASH_SCALE = variable("flash");
  var fallback = (name, defaultValue) => ite(ne(variable(name), void 0), variable(name), defaultValue);
  var wide = (width) => mul(sub(rand(), 0.5), width);
  var puff2 = (point, velocity, world, radius, life, opacity, growth = SMOKE2.growth) => mesh({
    shape: "sphere",
    p: point,
    v: velocity,
    wv: world,
    r: radius,
    seg: SMOKE2.width,
    seg2: SMOKE2.height,
    life,
    c0: SMOKE2.color,
    a: opacity,
    fade: true,
    lit: true,
    g: SMOKE2.gravity,
    drag: SMOKE2.drag,
    grow: growth
  });
  var flameBit = (point, velocity, world, radius, life) => [
    set("bitPoint", point),
    set("bitVelocity", velocity),
    set("bitWorld", world),
    set("bitRadius", radius),
    set("bitLife", life),
    set("bitColour", floor(mul(rand(), FLAME_COLORS.length))),
    mesh({
      shape: "icosahedron",
      p: variable("bitPoint"),
      v: variable("bitVelocity"),
      wv: variable("bitWorld"),
      r: variable("bitRadius"),
      seg: 1,
      rot: [mul(rand(), 3), mul(rand(), 3), 0],
      spin: [3, 4, 2],
      life: variable("bitLife"),
      c0: pick(FLAME_COLORS, variable("bitColour")),
      add: eq(variable("bitColour"), FLAME_ADDITIVE),
      a: 0.9,
      fade: true,
      g: -1.4,
      drag: 1.4,
      grow: 2.2
    })
  ];
  var flashPiece = (shape, radius, height, width, at3, rot, color) => mesh({ shape, r: radius, ...height === void 0 ? {} : { h: height }, seg: width, seg2: shape === "sphere" ? 8 : 1, p: ORIGIN4, at: at3, rot, roll: variable("roll"), ramp: FLASH_RAMP, life: FLASH_SECONDS, c0: color, a: FLASH_OPACITY, add: true });
  var MUZZLE_FLASH2 = {
    id: "viewmodel_muzzle_flash",
    pageId: "event:viewmodel_muzzle_flash",
    team: "weapons",
    budget: { particles: 14, lights: 1 },
    loop: 0.1,
    setup: [
      set("size", fallback("size", 1)),
      set("puffs", fallback("puffs", DEFAULT_SMOKE.puffs)),
      set("radius", fallback("radius", DEFAULT_SMOKE.radius)),
      set("opacity", fallback("opacity", DEFAULT_SMOKE.opacity)),
      set("life", fallback("life", DEFAULT_SMOKE.life)),
      set("drift", fallback("drift", DEFAULT_SMOKE.drift)),
      set("rise", fallback("rise", DEFAULT_SMOKE.rise)),
      set("growth", fallback("growth", DEFAULT_SMOKE.growth)),
      set("flash", fallback("flash", DEFAULT_SMOKE.flash)),
      set("driftSpread", fallback("driftSpread", DEFAULT_SPREAD.drift)),
      set("riseSpread", fallback("riseSpread", DEFAULT_SPREAD.rise)),
      set("sideSpread", fallback("sideSpread", DEFAULT_SPREAD.side)),
      set("lifeSpread", ite(ne(variable("lifeSpread"), void 0), variable("lifeSpread"), mul(variable("life"), 0.3)))
    ],
    timeline: [
      set("angles", []),
      repeat(4, append("angles", add(div(mul(INDEX, PI), 2), mul(rand(), 0.6)))),
      set("roll", mul(rand(), PI)),
      when(gt(FLASH_SCALE, 0), [
        flash(ORIGIN4, 16756832, mul(4, SIZE, FLASH_SCALE), FLASH_SECONDS, mul(2, SIZE, FLASH_SCALE), true, true),
        flashPiece("cone_open", mul(0.013, SIZE, FLASH_SCALE), mul(0.085, SIZE, FLASH_SCALE), 10, [mul(0.042, SIZE, FLASH_SCALE), 0, 0], [0, 0, -PI / 2], 16757575),
        repeat(
          4,
          set("angle", pick(variable("angles"), INDEX)),
          flashPiece(
            "cone",
            mul(5e-3, SIZE, FLASH_SCALE),
            mul(0.04, SIZE, FLASH_SCALE),
            6,
            [mul(0.012, SIZE, FLASH_SCALE), mul(cos(variable("angle")), 0.016, SIZE, FLASH_SCALE), mul(sin(variable("angle")), 0.016, SIZE, FLASH_SCALE)],
            [variable("angle"), 0, -PI / 2],
            16757575
          )
        ),
        flashPiece("sphere", mul(0.016, SIZE, FLASH_SCALE), void 0, 12, [mul(8e-3, SIZE, FLASH_SCALE), 0, 0], [0, 0, 0], 16773568)
      ]),
      repeat(
        variable("puffs"),
        puff2(
          ORIGIN4,
          [add(variable("drift"), mul(rand(), variable("driftSpread"))), add(variable("rise"), mul(rand(), variable("riseSpread"))), mul(sub(rand(), 0.5), variable("sideSpread"))],
          [0, 0, 0],
          mul(variable("radius"), SIZE),
          add(variable("life"), mul(rand(), variable("lifeSpread"))),
          variable("opacity"),
          variable("growth")
        )
      )
    ]
  };
  var SMOKE_PUFF = {
    id: "weapon_smoke_puff",
    pageId: "event:weapon_smoke_puff",
    team: "weapons",
    budget: { particles: 1 },
    loop: 0.1,
    timeline: [puff2(ORIGIN4, void 0, [variable("vx"), variable("vy"), variable("vz")], variable("radius"), variable("life"), variable("opacity"))]
  };
  var BACKBLAST = {
    id: "launcher_backblast",
    pageId: "event:launcher_backblast",
    team: "weapons",
    budget: { particles: 40 },
    loop: 0.1,
    timeline: [
      repeat(26, puff2(ORIGIN4, [neg(add(1.5, mul(rand(), 3))), 0, 0], [wide(1.4), wide(0.8), wide(1.4)], add(0.03, mul(rand(), 0.03)), add(1.8, mul(rand(), 1.4)), 0.5)),
      repeat(14, ...flameBit(ORIGIN4, [neg(add(2, mul(rand(), 2))), 0, 0], [wide(1), wide(0.6), wide(1)], 0.02, 0.25))
    ]
  };
  var FLAME_JET = {
    id: "flame_jet",
    pageId: "event:flame_jet",
    team: "weapons",
    budget: { particles: 30 },
    loop: 0.1,
    timeline: [
      repeat(
        floor(mul(420, variable("dt"), variable("scale"))),
        set("speed", mul(add(2.2, mul(rand(), 1.1)), variable("scale"))),
        ...flameBit(
          [mul(rand(), variable("speed"), min(variable("dt"), 0.3)), 0, 0],
          [variable("speed"), 0, 0],
          [wide(0.35), mul(sub(rand(), 0.3), 0.3), wide(0.35)],
          add(0.02, mul(rand(), 0.022)),
          add(0.4, mul(rand(), 0.35))
        )
      ),
      when(lt(rand(), 0.5), [
        puff2([add(mul(1.1, variable("scale")), mul(rand(), 0.4)), 0, 0], void 0, [mul(vx(DIRECTION), 0.6), 0.35, mul(vz(DIRECTION), 0.6)], 0.03, 1.6, 0.4)
      ])
    ]
  };
  var VIEWMODEL_EFFECTS = [MUZZLE_FLASH2, SMOKE_PUFF, BACKBLAST, FLAME_JET];
  var aliasOf = (base, id, changes) => ({ ...base, id, pageId: `vehicle:${id}`, anchor: CAR_ORIGIN2, ...changes });
  var BODYWORK_IMPACT = {
    id: "impact_bodywork",
    pageId: "vehicle:impact_bodywork",
    team: "vehicles",
    budget: { particles: 80, debris: 20, lights: 1 },
    loop: 2,
    timeline: [call2("bodywork_impact", [0, 0, 0], NORMAL, [variable("dx"), variable("dy"), variable("dz")], variable("bore"), variable("paint"), variable("metal"))]
  };
  var GLASS_PIECE = 11061464;
  var GLASS_DUST = 12572386;
  var HIT = [0, 0, 0];
  var VEHICLE_GLASS_CHIP = {
    id: "vehicle_glass_chip",
    pageId: "vehicle:vehicle_glass_chip",
    team: "vehicles",
    budget: { particles: 16, debris: 6 },
    loop: 2,
    timeline: [
      burst("add", 6, { p: HIT, box: [0.04, 0.04, 0.04], size: [8e-3, 0.02], life: [0.12, 0.3], c0: 16777215, a: 0.9, fi: 0.3 }),
      burst("normal", 6, { p: HIT, dir: NORMAL, sp: [0.3, 0.9], drag: 3, life: [0.4, 0.8], size: [0.04, 0.08], grow: 2, c0: GLASS_DUST, a: 0.18 }),
      repeat(6, debris({ p: HIT, box: [0.03, 0.03, 0.03], dir: NORMAL, cone: 0.6, sp: [0.4, 1.4], size: [rnd(2e-3, 4e-3), 2e-3, rnd(2e-3, 4e-3)], c: GLASS_PIECE, spin: 20, life: 6, bounce: 0.2 }))
    ]
  };
  var VEHICLE_GLASS_SHATTER = {
    id: "vehicle_glass_shatter",
    pageId: "vehicle:vehicle_glass_shatter",
    team: "vehicles",
    budget: { particles: 40, debris: 0 },
    loop: 2,
    timeline: [
      burst("add", 24, { p: HIT, box: [0.5, 0.3, 0.5], size: [0.01, 0.03], life: [0.15, 0.5], c0: 16777215, a: 0.9, fi: 0.3 }),
      burst("normal", 10, { p: [0, -0.15, 0], box: [0.5, 0.2, 0.5], sp: [0.1, 0.4], drag: 2, life: [0.6, 1.1], size: [0.08, 0.14], grow: 2.5, c0: GLASS_DUST, a: 0.14 })
    ]
  };
  var VEHICLE_EFFECTS = [
    BODYWORK_IMPACT,
    VEHICLE_GLASS_CHIP,
    VEHICLE_GLASS_SHATTER,
    /** The engine on fire: `engine_smoke` at its worst condition (black smoke, flames in the hood, a light). */
    aliasOf(ENGINE_SMOKE, "vehicle_fire", { params: { id: "condition", options: ["100", "60", "30", "10"], default: 3 }, loop: 12 }),
    /** The exhaust of a car under way: `engine_smoke` in the best condition, for half a second so a moving car asks again. */
    aliasOf(ENGINE_SMOKE, "vehicle_exhaust", { params: { id: "condition", options: ["100", "60", "30", "10"], default: 0 }, loop: 0.5 }),
    /**
     * A hole in a tank: the page's drips, falling from the point it is played at (the hole). No pool of its own: the pool is the liquid that came out, laid by the
     * host's fluid world as it leaks (it grows with the volume and spreads by the liquid's own kind), not a drawing of a size the page chose.
     */
    aliasOf(FUEL_LEAK_ONLY, "vehicle_leak", { anchor: TANK, timeline: [] }),
    /** The leak caught fire (an incendiary or tracer round, a spark, a fire near): the page's whole sequence, the fire running along the pool to the tank and the blast. */
    aliasOf(FUEL_LEAK, "vehicle_leak_ignited", {})
  ];
  var vector = [variable("vx"), variable("vy"), variable("vz")];
  var range = (name) => [variable(name), variable(name)];
  var singleParticle = (id, system) => ({
    id,
    pageId: `particle:${id}`,
    team: "world",
    budget: { particles: 1, lights: 0 },
    loop: 1e-3,
    timeline: [
      spawn(system, {
        p: [0, 0, 0],
        v: vector,
        life: range("life"),
        size: range("size"),
        grow: variable("grow"),
        c0: variable("color"),
        a: variable("alpha"),
        g: variable("gravity"),
        drag: variable("drag")
      })
    ]
  });
  var SINGLE_PARTICLE_EFFECTS = [singleParticle("particle_puff", "normal"), singleParticle("particle_glow", "add"), singleParticle("particle_streak", "streak")];
  var ALL_EFFECTS = [BLOOD_HIT, HEADSHOT, DISMEMBER, BLOATER_CLOUD, SCREAMER_SHRIEK, CORPSE_DECAY, REANIMATION, EYES_IN_FOG, MUZZLE_FLASH, IMPACT_BY_MATERIAL, PENETRATION, CASINGS_AND_MAGAZINE, MOLOTOV, GRENADE, EXPLOSIVE_BARREL, SHOPFRONT_GLASS, DOOR_STAGES, BUILDING_COLLAPSE, BLOCK_WALL, METAL_DOOR_EFFECT, IRON_RAILING, WOODEN_FENCE, HIT_POINT_BREAKAGE, PRESSURE_CYLINDERS, BUILDING_FIRE, RAIN_AND_PUDDLES, FOG_AND_ASH, SCRAPING_SPARKS, ENGINE_SMOKE, FUEL_LEAK, CAR_EXPLOSION, WINDSHIELD, HEADLIGHTS_IN_RAIN, DAMAGE_AND_BITE, INFECTION_PHASES, PANIC, BLOATER_BLINDNESS, CAMPFIRE, COUGH_AND_BREATH];
  var WORKSHOP_EFFECTS = Object.fromEntries(ALL_EFFECTS.map((effect) => [effect.id, effect]));
  var GAME_EFFECTS = { ...WORKSHOP_EFFECTS, ...Object.fromEntries([...EVENT_EFFECTS, ...VIEWMODEL_EFFECTS, ...VEHICLE_EFFECTS, ...SINGLE_PARTICLE_EFFECTS].map((effect) => [effect.id, effect])) };
  var TABLE = {
    concrete: { dust: 9078138, chip: 7236195, spark: 2 },
    metal: { dust: 0, chip: 0, spark: 18 },
    wood: { dust: 6967352, chip: 8017200, spark: 0 },
    glass: { dust: 12572386, chip: 11061464, spark: 0 },
    flesh: { dust: 0, chip: 0, spark: 0 },
    water: { dust: 0, chip: 0, spark: 0 }
  };
  function sparkSpec(material2) {
    return TABLE[material2];
  }
  var BLOOD_COLORS = [9046538, 5901328, 3808274, 1906964];
  var BLEED_BY_AGE = [1, 0.7, 0.35, 0.1];
  function drySplash(engine, point, exitDirection, scale) {
    engine.burst("normal", 16 * scale, { p: point, dir: exitDirection, cone: 1, sp: [0.5, 1.6], drag: 2, life: [0.9, 1.6], size: [0.1, 0.2], grow: 4, c0: 3024930, c1: 1381135, a: 0.6, g: -0.15 });
    for (let index = 0; index < engine.scaled(5); index++) engine.debrisPiece({ p: point, dir: exitDirection, cone: 1, sp: [0.5, 2], size: [0.03, 8e-3, 0.03], c: 1841430, life: 6 });
    engine.decal([point[0], 0, point[2] + exitDirection[2] * 0.6, 0.25, 1709844, { grow: 0.4, ar: 0.7 }]);
  }
  function bloodHit(engine, point, exitDirection, age, scale = 1) {
    if (age === 3) return drySplash(engine, point, exitDirection, scale);
    const amount = BLEED_BY_AGE[age];
    const color = BLOOD_COLORS[age];
    engine.burst("normal", 10 * amount * scale, { p: point, dir: negated(exitDirection), cone: 0.9, sp: [0.2, 0.9], drag: 3, life: [0.25, 0.5], size: [0.08, 0.14], grow: 3, c0: color, a: 0.65 });
    engine.burst("normal", 45 * amount * scale, { p: point, dir: exitDirection, cone: 0.45, sp: [2.5, 6], life: [1, 1.6], size: [0.035, 0.07], c0: color, a: 0.95, g: 9.8, fi: 0, gnd: 3, ds: [0.06, 0.16] });
    engine.burst("normal", 14 * amount * scale, { p: point, dir: exitDirection, cone: 0.5, sp: [1, 2.5], drag: 2.5, life: [0.4, 0.8], size: [0.1, 0.18], grow: 3, c0: color, a: 0.45 });
  }
  function waterImpact(engine, point, scale) {
    engine.burst("normal", 22 * scale, { p: point, dir: [0, 1, 0], cone: 0.5, sp: [1.5, 3.5], life: [0.4, 0.7], size: [0.03, 0.06], c0: 13162214, a: 0.7, g: 9.8, fi: 0, gnd: 1 });
    engine.ring([plus(point, 0, 0.012, 0), 0.02, 0.6, 0.7, 8425640]);
    engine.ring([plus(point, 0, 0.013, 0), 0.02, 0.35, 0.5, 8425640]);
  }
  function impact(engine, material2, point, normal, scale = 1, age = 0) {
    if (material2 === "flesh") return bloodHit(engine, point, negated(normal), age, scale);
    if (material2 === "water") return waterImpact(engine, point, scale);
    const spec = sparkSpec(material2);
    if (spec.dust) engine.burst("normal", 14 * scale, { p: point, dir: normal, cone: 0.6, sp: [0.6, 2.4], drag: 2.5, life: [0.6, 1.2], size: [0.08, 0.16], grow: 4, c0: spec.dust, c1: 3815734, a: 0.55, g: -0.1 });
    if (spec.chip) {
      const size = material2 === "wood" ? [0.015, 0.015, 0.09] : material2 === "glass" ? [0.03, 4e-3, 0.03] : [0.03, 0.03, 0.03];
      for (let index = 0; index < engine.scaled(material2 === "wood" ? 8 : 6) * scale; index++) {
        engine.debrisPiece({ p: point, dir: normal, cone: 0.8, sp: [1.5, 4], size, k: [0.6, 1.4], c: spec.chip, life: 6 });
      }
    }
    if (spec.spark && engine.quality < 2) {
      engine.burst("streak", spec.spark * scale, { p: point, dir: normal, cone: material2 === "metal" ? 0.9 : 0.5, sp: [3, 9], life: [0.15, 0.45], len: 0.025, c0: 16773312, c1: 16734736, g: 9.8, gnd: 2 });
      engine.burst("add", material2 === "metal" ? 3 : 1, { p: point, size: [0.12, 0.2], life: 0.06, c0: 16769184, fi: 0 });
      if (material2 === "metal") engine.flash([plusScaled(point, normal, 0.2), 16756832, 2, 0.06, 5]);
    }
    if (material2 === "glass") engine.burst("add", 5, { p: point, r: 0.15, size: [0.02, 0.05], life: [0.2, 0.5], c0: 16777215, a: 0.9, fi: 0.3 });
    if (engine.quality < 2) {
      const size = material2 === "glass" ? 0.07 : material2 === "metal" ? 0.05 : 0.06;
      engine.decal([point[0], point[1], point[2], size, material2 === "metal" ? 2762018 : 920844, { n: normal, grow: 0, life: 60 }]);
    }
  }
  var COLUMNS = 6;
  var ROWS = 5;
  var ORIGIN5 = [-2.2, 0, 2.6];
  var BLOCK_SIZE = [0.5, 0.44, 0.25];
  var OBJECT_ID_DRAWS2 = 4;
  var FLOOR2 = 0.13;
  var QUARTER_TURN = 1.5708;
  var clamp2 = (value, low, high) => value < low ? low : value > high ? high : value;
  function createBlocks() {
    const blocks = [];
    for (let row = 0; row < ROWS; row++) {
      for (let column = 0; column < COLUMNS; column++) {
        const home = [(column - 2.5) * BLOCK_SIZE[0] + (row % 2 ? 0.12 : 0), 0.22 + row * BLOCK_SIZE[1]];
        blocks.push({ home, x: home[0], y: home[1], rotation: [0, 0, 0], holes: [], motion: void 0 });
      }
    }
    return blocks;
  }
  function createBlocksBehavior() {
    let blocks = createBlocks();
    return {
      reset() {
        blocks = createBlocks();
      },
      act(host, action, args) {
        const random = host.engine.random;
        if (action === "hit") {
          const { x, y, scale } = args;
          let best;
          let bestDistance = 9;
          for (const block of blocks) {
            const distance = Math.hypot(block.x - x, block.y - y);
            if (distance < bestDistance) {
              bestDistance = distance;
              best = block;
            }
          }
          if (!best) return;
          const offsetX = clamp2(x - best.x, -0.2, 0.2);
          const offsetY = clamp2(y - best.y, -0.17, 0.17);
          for (let draw = 0; draw < OBJECT_ID_DRAWS2; draw++) random.next();
          const chipTurn = random.between(0, 6);
          const chipScale = random.between(0.8, 1.3) * scale;
          for (let draw = 0; draw < OBJECT_ID_DRAWS2; draw++) random.next();
          best.holes.push({ x: offsetX, y: offsetY, scale, chipTurn, chipScale });
          impact(host.engine, "concrete", [ORIGIN5[0] + x, y, ORIGIN5[2] + 0.13], [0, 0, 1], 0.8);
        } else if (action === "collapse") {
          const { x, y } = args;
          for (const block of blocks) {
            const dx = block.x - x;
            const dy = block.y - y;
            block.motion = {
              vx: dx * random.between(0.8, 2),
              vy: random.between(0.5, 2.5) + dy * 0.5,
              vz: random.between(-2.2, -0.4),
              wx: random.between(-4, 4),
              wy: random.between(-3, 3),
              wz: random.between(-4, 4),
              rest: false
            };
          }
        }
      },
      query(_host, name) {
        if (name === "blocks") return blocks;
        throw new Error(`blocks: unknown query ${name}`);
      },
      update(_host, dt) {
        for (const block of blocks) {
          const motion = block.motion;
          if (!motion || motion.rest) continue;
          motion.vy -= 9.8 * dt;
          block.x += motion.vx * dt;
          block.y += motion.vy * dt;
          block.rotation[0] += motion.wx * dt;
          block.rotation[1] += motion.wy * dt;
          block.rotation[2] += motion.wz * dt;
          if (block.y < FLOOR2) {
            block.y = FLOOR2;
            motion.vy *= -0.25;
            motion.vx *= 0.5;
            motion.vz *= 0.5;
            motion.wx *= 0.5;
            motion.wy *= 0.5;
            motion.wz *= 0.5;
            if (Math.abs(motion.vy) < 0.4 && Math.hypot(motion.vx, motion.vz) < 0.3) {
              motion.rest = true;
              block.rotation[0] = Math.round(block.rotation[0] / QUARTER_TURN) * QUARTER_TURN;
              block.rotation[2] = Math.round(block.rotation[2] / QUARTER_TURN) * QUARTER_TURN;
            }
          }
        }
      }
    };
  }
  var ORIGIN6 = [5.6, 0, 0.8];
  var MAX_TILT = 0.25;
  function createCarBehavior() {
    let y = 0;
    let rise;
    let spin = 0;
    let roll = 0;
    return {
      reset() {
        y = 0;
        rise = void 0;
        spin = 0;
        roll = 0;
      },
      act(_host, action, args) {
        if (action === "launch") {
          const launch = args;
          rise = launch.rise;
          spin = launch.spin;
        } else if (action === "step") {
          if (rise === void 0) return;
          const dt = args.dt;
          rise -= 9.8 * dt;
          y = Math.max(0, y + rise * dt);
          roll += spin * dt;
          spin *= Math.exp(-dt * 2);
          if (y === 0 && rise < 0) {
            rise = void 0;
            roll = Math.min(MAX_TILT, Math.max(-MAX_TILT, roll));
          }
        }
      },
      query(_host, name, args) {
        if (name === "position") return [ORIGIN6[0], y, ORIGIN6[2]];
        if (name === "point") {
          const [x, py, z] = args;
          const point = carPoint(x, py, z);
          return [point[0], point[1] + y, point[2]];
        }
        if (name === "roll") return roll;
        throw new Error(`car: unknown query ${name}`);
      },
      update() {
      }
    };
  }
  var FULL_TURN_ROUNDED = 6.28;
  var SHORT_RAYS = 7;
  var LONG_RAYS = 12;
  var STREAKS_PER_HIT = 5;
  function createCracksBehavior() {
    let cracks = [];
    let streaks = [];
    return {
      reset() {
        cracks = [];
        streaks = [];
      },
      act(host, action, args) {
        if (action === "blood_streaks") {
          const { x: x2, y: y2 } = args;
          const random2 = host.engine.random;
          const group = [];
          for (let index = 0; index < STREAKS_PER_HIT; index++) {
            group.push({ x: x2 - 18 + index * 8, y: y2 - 10, dx: random2.between(-3, 3), dy: random2.between(18, 40), width: random2.between(5, 9) });
          }
          streaks.push(group);
          return;
        }
        if (action !== "crack") return;
        const { x, y, big } = args;
        const random = host.engine.random;
        const count = big ? LONG_RAYS : SHORT_RAYS;
        const rays = [];
        for (let ray = 0; ray < count; ray++) {
          let angle = ray / count * FULL_TURN_ROUNDED + random.between(-0.3, 0.3);
          const segments = [];
          let remaining = big ? random.between(40, 110) : random.between(15, 45);
          while (remaining > 0) {
            const length = random.between(6, 14);
            angle += random.between(-0.35, 0.35);
            segments.push([Math.cos(angle) * length, Math.sin(angle) * length]);
            remaining -= length;
          }
          rays.push(segments);
        }
        cracks.push({ x, y, rays, rings: big ? [12, 26] : [8] });
      },
      query(_host, name) {
        if (name === "cracks") return cracks;
        if (name === "streaks") return streaks;
        throw new Error(`cracks: unknown query ${name}`);
      },
      update() {
      }
    };
  }
  function chips(engine, point, direction, count, spread) {
    for (let index = 0; index < engine.scaled(count); index++) {
      engine.debrisPiece({ p: point, dir: direction, cone: spread || 0.9, sp: [1, 3], size: [0.012, 0.012, 0.09], k: [0.6, 1.4], c: 11569754, life: 20 });
    }
    engine.burst("normal", count, { p: point, dir: direction, cone: 0.8, sp: [0.3, 1.2], drag: 2, life: [0.8, 1.4], size: [0.08, 0.15], grow: 3, c0: 8020040, a: 0.4 });
  }
  function sparkAt(engine, point, direction, count, spread) {
    engine.burst("streak", count, { p: point, dir: direction, cone: spread || 0.8, sp: [2.5, 7], life: [0.2, 0.5], len: 0.025, c0: 16773312, c1: 16732176, g: 9.8, gnd: 2 });
    engine.burst("add", 2, { p: point, size: [0.1, 0.18], life: 0.06, c0: 16767136, fi: 0 });
  }
  function rustAt(engine, point, count) {
    engine.burst("normal", count, { p: point, r: 0.1, sp: [0.1, 0.5], life: [1, 1.6], size: [0.02, 0.035], c0: 8014378, a: 0.9, g: 6, fi: 0, gnd: 1 });
    engine.burst("normal", Math.ceil(count / 2), { p: point, r: 0.08, sp: [0.2, 0.5], drag: 2, life: [0.8, 1.3], size: [0.08, 0.14], grow: 3, c0: 6965812, a: 0.3 });
  }
  var SPOT2 = [-2.2, 0, 2.6];
  var WALL_X = -8.2;
  var QUARTER_TURN2 = Math.PI / 2;
  var lerp3 = (from, to, amount) => from + (to - from) * amount;
  var clamp3 = (value, low, high) => value < low ? low : value > high ? high : value;
  function createCylinderBehavior() {
    let position = SPOT2;
    let velocity = [0, 0, 0];
    let rotationZ = 0;
    let angle = 0;
    let spin = 0;
    let live = false;
    let oxygen = false;
    let direction = [1, 0, 0];
    const clear = () => {
      position = SPOT2;
      velocity = [0, 0, 0];
      rotationZ = 0;
      angle = 0;
      spin = 0;
      live = false;
      direction = [1, 0, 0];
    };
    return {
      reset: clear,
      act(host, action, args) {
        if (action === "choose") {
          clear();
          oxygen = args.oxygen;
        } else if (action === "puncture") {
          live = true;
          if (oxygen) velocity = [-5, 0, -0.3];
          else spin = 9;
        } else if (action === "step") {
          if (!live) return;
          const { dt, t } = args;
          const k = clamp3(1 - (t - 0.6) / 3.4, 0, 1);
          if (!oxygen) {
            rotationZ = lerp3(rotationZ, QUARTER_TURN2, dt * 8);
            const y = lerp3(position[1], 0.09, dt * 8);
            angle += spin * k * dt;
            direction = [Math.cos(angle), 0, -Math.sin(angle)];
            position = [position[0] + direction[0] * (-0.6 * k * dt), y + direction[1] * (-0.6 * k * dt), position[2] + direction[2] * (-0.6 * k * dt)];
            return;
          }
          let [vx2, vy2, vz2] = velocity;
          if (k > 0) vx2 -= 4 * k * dt;
          const damping = Math.exp(-dt * (k > 0 ? 0.3 : 3));
          vx2 *= damping;
          vy2 *= damping;
          vz2 *= damping;
          velocity = [vx2, vy2, vz2];
          rotationZ = lerp3(rotationZ, -QUARTER_TURN2, dt * 10);
          position = [position[0] + vx2 * dt, lerp3(position[1], 0.12, dt * 10) + vy2 * dt, position[2] + vz2 * dt];
          if (position[0] < WALL_X) {
            position = [WALL_X, position[1], position[2]];
            velocity = [velocity[0] * -0.3, velocity[1], velocity[2]];
            host.engine.screen.shake += 0.08;
            sparkAt(host.engine, position, normalized([1, 0.5, 0]), 16, 1);
          }
        }
      },
      query(_host, name) {
        switch (name) {
          case "live":
            return live;
          case "oxygen":
            return oxygen;
          case "position":
            return position;
          case "direction":
            return direction;
          case "speed_x":
            return velocity[0];
          case "rotation_z":
            return rotationZ;
          case "tip":
            return [position[0] + direction[0] * 0.3, 0.1, position[2] + direction[2] * 0.3];
          case "back":
            return [position[0] + 1.1, position[1], position[2]];
          default:
            throw new Error(`cylinder: unknown query ${name}`);
        }
      },
      update() {
      }
    };
  }
  var METAL_DOOR = { width: 1.1, height: 2.2, columns: 14, rows: 24, shiftX: 0.56, shiftY: 1.1 };
  function plateVertices(geometry) {
    const { width, height, columns, rows, shiftX, shiftY } = geometry;
    const xs = Array.from({ length: columns + 1 }, (_, column) => column * width / columns - width / 2);
    const ys = Array.from({ length: rows + 1 }, (_, row) => row * height / rows - height / 2);
    const vertices = [];
    for (const x of [width / 2, -width / 2]) for (const y of ys) for (let depth = 0; depth < 2; depth++) vertices.push([x, y]);
    for (const y of [height / 2, -height / 2]) for (const x of xs) for (let depth = 0; depth < 2; depth++) vertices.push([x, y]);
    for (let face = 0; face < 2; face++) for (const y of ys) for (const x of xs) vertices.push([x, y]);
    return vertices.map(([x, y]) => [x + shiftX, y + shiftY]);
  }
  var doorVertices;
  function createPlateBehavior(geometry = METAL_DOOR) {
    const vertices = geometry === METAL_DOOR ? doorVertices ?? (doorVertices = plateVertices(geometry)) : plateVertices(geometry);
    let dents = [];
    return {
      reset() {
        dents = [];
      },
      act(host, action, args) {
        if (action !== "dent") return;
        const { x, y, radius, depth } = args;
        let touched = 0;
        for (const [vertexX, vertexY] of vertices) {
          if (Math.hypot(vertexX - x, vertexY - y) < radius) {
            host.engine.random.next();
            touched++;
          }
        }
        dents.push({ x, y, radius, depth, vertices: touched });
      },
      query(_host, name) {
        if (name === "dents") return dents;
        throw new Error(`plate: unknown query ${name}`);
      },
      update() {
      }
    };
  }
  function createRainBehavior() {
    return {
      reset() {
      },
      act(host, action, args) {
        const { engine, camera: camera2 } = host;
        if (action === "init") {
          const { count, wind } = args;
          engine.rain.init(count, wind);
        } else if (action === "update") {
          const { dt, splash } = args;
          engine.rain.update(dt, splash, camera2.position);
        }
      },
      query(host, name) {
        if (name === "count") return host.engine.rain.count;
        if (name === "on") return host.engine.rain.on;
        throw new Error(`rain: unknown query ${name}`);
      },
      update() {
      }
    };
  }
  var WALKER_COUNT = 10;
  var ARRIVAL_DISTANCE = 0.05;
  var SWAY_AMPLITUDE = 0.04;
  var BOB_AMPLITUDE = 0.04;
  var STRIDE_FACTOR = 4.5;
  var PHASES = [0, 0, 3.59629, 0, 0, 0, 2.946505, 0, 0, 0, 2.44693];
  function createWalkers() {
    return Array.from({ length: WALKER_COUNT }, () => ({ x: 0, z: 0, facing: 0, bob: 0, sway: 0, walk: void 0 }));
  }
  function createWalkersBehavior(phases = PHASES) {
    let walkers = createWalkers();
    return {
      reset() {
        walkers = createWalkers();
      },
      act(_host, action, args) {
        if (action === "place") {
          const { index, x, z, facing } = args;
          Object.assign(walkers[index], { x, z, facing });
        } else if (action === "walk") {
          const { index, to, speed } = args;
          walkers[index].walk = { toX: to[0], toZ: to[2], speed };
        } else if (action === "move_x") {
          const { index, x } = args;
          walkers[index].x = x;
        }
      },
      query(_host, name, args) {
        const walker = walkers[args[0]];
        if (name === "x") return walker.x;
        if (name === "z") return walker.z;
        if (name === "is_walking") return walker.walk !== void 0;
        if (name !== "point") throw new Error(`walkers: unknown query ${name}`);
        const [localX, localY, localZ] = args[1];
        const swayedX = Math.cos(walker.sway) * localX - Math.sin(walker.sway) * localY;
        const swayedY = Math.sin(walker.sway) * localX + Math.cos(walker.sway) * localY + walker.bob;
        return [Math.cos(walker.facing) * swayedX + Math.sin(walker.facing) * localZ + walker.x, swayedY, -Math.sin(walker.facing) * swayedX + Math.cos(walker.facing) * localZ + walker.z];
      },
      update(_host, dt, elapsed) {
        walkers.forEach((walker, index) => {
          walker.sway = Math.sin(elapsed * 1.3 + phases[index + 1]) * SWAY_AMPLITUDE;
          const walk = walker.walk;
          if (!walk) return;
          const dx = walk.toX - walker.x;
          const dz = walk.toZ - walker.z;
          const distance = Math.hypot(dx, dz);
          if (distance <= ARRIVAL_DISTANCE) {
            walker.walk = void 0;
            return;
          }
          const step = Math.min(distance, walk.speed * dt);
          walker.x += dx / distance * step;
          walker.z += dz / distance * step;
          walker.facing = Math.atan2(dx, dz);
          walker.bob = Math.abs(Math.cos(elapsed * walk.speed * STRIDE_FACTOR + phases[index + 1])) * BOB_AMPLITUDE;
        });
      }
    };
  }
  var WORKSHOP_BEHAVIORS = {
    walkers: () => createWalkersBehavior(),
    cracks: () => createCracksBehavior(),
    blocks: () => createBlocksBehavior(),
    plate: () => createPlateBehavior(),
    cylinder: () => createCylinderBehavior(),
    car: () => createCarBehavior(),
    rain: () => createRainBehavior()
  };
  var NOOP = () => {
  };
  function createSchedule() {
    const entries = [];
    const spare = [];
    return {
      at(time, action) {
        const entry = spare.pop() ?? { time: 0, action: NOOP };
        entry.time = time;
        entry.action = action;
        entries.push(entry);
      },
      update(now) {
        for (let index = entries.length - 1; index >= 0; index--) {
          const entry = entries[index];
          if (!entry || entry.time > now) continue;
          const action = entry.action;
          entries.splice(index, 1);
          entry.action = NOOP;
          spare.push(entry);
          action();
        }
      },
      clear() {
        for (const entry of entries) {
          entry.action = NOOP;
          spare.push(entry);
        }
        entries.length = 0;
      },
      get pending() {
        return entries.length;
      }
    };
  }
  function isExpr(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value) && "$" in value;
  }
  var asNumber = (value) => value;
  var asVector = (value) => value;
  var EASE_LIMIT = 1;
  function ease2(value) {
    return value < 0 ? 0 : value > EASE_LIMIT ? EASE_LIMIT : value * value * (3 - 2 * value);
  }
  function reduceVectors(operands, combine) {
    const [first, ...rest] = operands.map(asVector);
    return rest.reduce((total, next) => [combine(total[0], next[0]), combine(total[1], next[1]), combine(total[2], next[2])], first);
  }
  function evaluateCall(name, args) {
    const [first, second, third] = args;
    switch (name) {
      case "concat":
        return args.map(String).join("");
      case "add":
        return args.reduce((total, next) => total + asNumber(next), 0);
      case "sub":
        return asNumber(first) - asNumber(second);
      case "mul":
        return args.reduce((total, next) => total * asNumber(next), 1);
      case "div":
        return asNumber(first) / asNumber(second);
      case "mod":
        return asNumber(first) % asNumber(second);
      case "neg":
        return -asNumber(first);
      case "abs":
        return Math.abs(asNumber(first));
      case "sqrt":
        return Math.sqrt(asNumber(first));
      case "exp":
        return Math.exp(asNumber(first));
      case "sin":
        return Math.sin(asNumber(first));
      case "cos":
        return Math.cos(asNumber(first));
      case "atan2":
        return Math.atan2(asNumber(first), asNumber(second));
      case "min":
        return Math.min(...args.map(asNumber));
      case "max":
        return Math.max(...args.map(asNumber));
      case "floor":
        return Math.floor(asNumber(first));
      case "ceil":
        return Math.ceil(asNumber(first));
      case "round":
        return Math.round(asNumber(first));
      case "clamp":
        return asNumber(first) < asNumber(second) ? asNumber(second) : asNumber(first) > asNumber(third) ? asNumber(third) : asNumber(first);
      case "lerp":
        return asNumber(first) + (asNumber(second) - asNumber(first)) * asNumber(third);
      case "ease":
        return ease2(asNumber(first));
      case "lt":
        return asNumber(first) < asNumber(second);
      case "gt":
        return asNumber(first) > asNumber(second);
      case "le":
        return asNumber(first) <= asNumber(second);
      case "ge":
        return asNumber(first) >= asNumber(second);
      case "eq":
        return first === second;
      case "ne":
        return first !== second;
      case "not":
        return !first;
      case "vadd":
        return reduceVectors(args, (total, next) => total + next);
      case "vsub":
        return reduceVectors(args, (total, next) => total - next);
      case "vscale":
        return asVector(first).map((component) => component * asNumber(second));
      case "vnorm":
        return normalized(asVector(first));
      case "vneg":
        return asVector(first).map((component) => -component);
      case "vlerp":
        return asVector(first).map((component, axis2) => component + (asVector(second)[axis2] - component) * asNumber(third));
      case "vx":
        return asVector(first)[0];
      case "vy":
        return asVector(first)[1];
      case "vz":
        return asVector(first)[2];
      case "vdist": {
        const dx = asVector(first)[0] - asVector(second)[0];
        const dy = asVector(first)[1] - asVector(second)[1];
        const dz = asVector(first)[2] - asVector(second)[2];
        return Math.sqrt(dx * dx + dy * dy + dz * dz);
      }
      case "with":
        return asVector(first).map((component, axis2) => axis2 === asNumber(second) ? asNumber(third) : component);
      default:
        throw new Error(`unknown expression: ${name}`);
    }
  }
  function resolve(value, context) {
    if (Array.isArray(value)) return value.map((entry) => resolve(entry, context));
    if (typeof value !== "object" || value === null) return value;
    if (!isExpr(value)) return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, resolve(entry, context)]));
    const args = value.a ?? [];
    switch (value.$) {
      case "rnd":
        return context.random.between(asNumber(resolve(args[0], context)), asNumber(resolve(args[1], context)));
      case "rand":
        return context.random.next();
      case "param":
        return args[0][context.param];
      case "paramIndex":
        return context.param;
      case "t":
        return context.time;
      case "dt":
        return context.dt;
      case "index":
        return context.index;
      case "quality":
        return context.quality;
      case "fresh":
        return context.fresh;
      case "direction":
        return context.direction;
      case "normal":
        return context.normal;
      case "scaled":
        return context.scaled(asNumber(resolve(args[0], context)));
      case "var":
        return context.variables.get(args[0]);
      case "at":
        return resolve(args[0], context)[asNumber(resolve(args[1], context))];
      case "query":
        return context.query(args[0], args[1], args.slice(2).map((entry) => resolve(entry, context)));
      case "cameraPosition":
        return context.camera.position;
      case "cameraForward":
        return context.camera.forward(asVector(resolve(args[0], context)));
      case "let":
        return resolve(args[2], { ...context, variables: new Map([...context.variables, [args[0], resolve(args[1], context)]]) });
      case "ite":
        return resolve(resolve(args[0], context) ? args[1] : args[2], context);
      case "and":
        return args.reduce((result, next) => result ? resolve(next, context) : result, true);
      case "or":
        return args.reduce((result, next) => result ? result : resolve(next, context), false);
      default:
        return evaluateCall(value.$, args.map((entry) => resolve(entry, context)));
    }
  }
  var PISTOL_BORE = 9e-3;
  var BARE_STEEL = 11778236;
  var DEFAULT_PAINT = 9147290;
  var DEFAULT_DIRECTION = [0, 0, -1];
  var MAX_SCALE = 3;
  var MIN_SCALE = 0.6;
  function reflected(direction, normal) {
    const along2 = direction[0] * normal[0] + direction[1] * normal[1] + direction[2] * normal[2];
    const out = [direction[0] - 2 * along2 * normal[0], direction[1] - 2 * along2 * normal[1], direction[2] - 2 * along2 * normal[2]];
    const length = Math.hypot(out[0], out[1], out[2]);
    if (length < 1e-6 || Math.abs(along2) > 0.98) return normal;
    return [out[0] / length, out[1] / length, out[2] / length];
  }
  var numberOr = (value, fallback2) => typeof value === "number" && Number.isFinite(value) ? value : fallback2;
  function bodyworkHitOf(values) {
    const raw = Array.isArray(values.direction) ? values.direction : [];
    const direction = raw.length === 3 && raw.every((entry) => typeof entry === "number" && Number.isFinite(entry)) ? [raw[0], raw[1], raw[2]] : DEFAULT_DIRECTION;
    return { direction, bore: numberOr(values.bore, PISTOL_BORE), paint: numberOr(values.paint, DEFAULT_PAINT), metal: numberOr(values.metal, BARE_STEEL) };
  }
  function bodyworkScale(bore) {
    return Math.min(MAX_SCALE, Math.max(MIN_SCALE, bore / PISTOL_BORE));
  }
  function bodyworkImpact(engine, point, normal, hit) {
    const scale = bodyworkScale(hit.bore);
    const off = reflected(hit.direction, normal);
    if (engine.quality < 2) {
      engine.burst("streak", Math.round(14 * scale), { p: point, dir: off, cone: 0.75, sp: [4, 12], life: [0.08, 0.3], len: 0.03, c0: 16774352, c1: 16738840, g: 9.8, gnd: 2 });
      engine.burst("add", 2, { p: plusScaled(point, normal, 0.01), size: [0.06 * scale, 0.12 * scale], life: 0.05, c0: 16770736, fi: 0 });
      engine.flash([plusScaled(point, normal, 0.15), 16760432, 1.6 * scale, 0.05, 4]);
    }
    const flakes = engine.scaled(Math.round(5 * scale));
    for (let index = 0; index < flakes; index++) {
      engine.debrisPiece({ p: point, dir: normal, cone: 0.9, sp: [1.2, 3.5], size: [8e-3 * scale, 12e-4, 6e-3 * scale], k: [0.5, 1.4], c: hit.paint, life: 6, bounce: 0.2 });
    }
    const slivers = engine.scaled(Math.round(2 * scale));
    for (let index = 0; index < slivers; index++) {
      engine.debrisPiece({ p: point, dir: off, cone: 0.6, sp: [2.5, 6], size: [25e-4, 15e-4, 0.01 * scale], k: [0.6, 1.3], c: hit.metal, life: 6, bounce: 0.35 });
    }
    engine.burst("normal", Math.round(6 * scale), { p: point, dir: normal, cone: 0.7, sp: [0.4, 1.4], drag: 2.5, life: [0.4, 0.9], size: [0.03, 0.07], grow: 3, c0: hit.paint, a: 0.45, g: -0.05 });
  }
  var UP12 = [0, 1, 0];
  var ZERO = [0, 0, 0];
  var FULL_TURN_DRAWN = 6.283;
  function scaledSizes(range2, factor) {
    return [range2[0] * Math.sqrt(factor), range2[1] * Math.sqrt(factor)];
  }
  function fireEmit(engine, key, dt, centre, radius, factor, options = {}) {
    const wind = options.wind ?? ZERO;
    const sqrtFactor = Math.sqrt(factor);
    engine.emit(`${key}f`, "add", 90 * factor, dt, () => ({
      p: centre,
      r: radius,
      flat: true,
      dir: options.dir ?? UP12,
      cone: 0.35,
      sp: [0.4, 1.4],
      v: wind,
      life: [0.35, 0.85],
      size: scaledSizes([0.22, 0.5], factor),
      grow: 0.35,
      c0: 16765562,
      c1: 9050629,
      a: 0.85,
      fi: 0.15,
      g: -2.2
    }));
    engine.emit(`${key}c`, "add", 30 * factor, dt, () => ({
      p: centre,
      r: radius * 0.6,
      flat: true,
      dir: UP12,
      cone: 0.3,
      sp: [0.3, 0.8],
      life: [0.2, 0.4],
      size: scaledSizes([0.25, 0.4], factor),
      grow: 0.6,
      c0: 16773824,
      c1: 16747040,
      a: 0.8,
      fi: 0.1,
      g: -1
    }));
    if (engine.quality < 2) {
      engine.emit(`${key}e`, "streak", 10 * factor, dt, () => {
        const jitter = plus(wind, engine.random.between(-0.4, 0.4), 0, engine.random.between(-0.4, 0.4));
        return { p: centre, box: [radius, 0, radius], dir: UP12, cone: 0.5, sp: [1.5, 3.5], v: jitter, life: [0.8, 1.8], len: 0.03, c0: 16756816, c1: 6295552, g: -0.6, drag: 0.4 };
      });
    }
    if (options.noSmoke) return;
    engine.emit(`${key}s`, "normal", (options.smoke || 14) * factor, dt, () => ({
      p: plus(centre, 0, 0.8 * sqrtFactor, 0),
      r: radius * 0.7,
      dir: UP12,
      cone: 0.35,
      sp: [0.6, 1.4],
      v: wind,
      drag: 0.15,
      life: [2.5, 4.5],
      size: scaledSizes([0.4, 0.8], factor),
      grow: 4,
      c0: options.smokeColor || 2762018,
      c1: 1184536,
      a: options.smokeAlpha || 0.42,
      fi: 0.2,
      g: -0.25
    }));
  }
  function ringOfDust(engine, point, scale) {
    for (let index = 0; index < engine.scaled(44); index++) {
      const angle = engine.random.next() * FULL_TURN_DRAWN;
      const spec = {
        p: plus(point, Math.cos(angle) * 0.5, 0.15, Math.sin(angle) * 0.5),
        dir: [Math.cos(angle), 0.08, Math.sin(angle)],
        cone: 0.15,
        sp: [4, 9 * scale],
        drag: 2.4,
        life: [1.4, 2.6],
        size: [0.5, 0.9],
        grow: 4,
        c0: 6117197,
        c1: 2762532,
        a: 0.5,
        fi: 0.1
      };
      engine.spawn("normal", spec);
    }
  }
  function explode(engine, point, scale, cameraPosition, chipColor) {
    engine.flash([plus(point, 0, 1, 0), 16752704, 14 * scale, 0.5, 30, "boom"]);
    engine.screen.shake += 0.7 * scale;
    engine.screen.white += 0.18 * scale;
    engine.burst("add", 55 * scale, { p: point, r: 0.3 * scale, sp: [2, 7 * scale], drag: 4, life: [0.25, 0.6], size: [0.7 * scale, 1.4 * scale], grow: 1.7, c0: 16773296, c1: 10103304, fi: 0.04 });
    engine.burst("add", 28 * scale, { p: plus(point, 0, 0.3, 0), r: 0.3, dir: UP12, cone: 0.7, sp: [2, 5 * scale], drag: 1.5, life: [0.6, 1.1], size: [0.6 * scale, 1 * scale], grow: 1.3, c0: 16760928, c1: 5902853, g: -2, fi: 0.05 });
    engine.ring([plus(point, 0, 0.05, 0), 0.3, 7 * scale, 0.55, 16767136]);
    const toCamera = normalized([cameraPosition[0] - point[0], cameraPosition[1] - point[1], cameraPosition[2] - point[2]]);
    engine.ring([plus(point, 0, 1, 0), 0.3, 5 * scale, 0.35, 16773328, toCamera]);
    engine.burst("normal", 32 * scale, { p: plus(point, 0, 0.6, 0), r: 0.8 * scale, dir: UP12, cone: 1.1, sp: [1, 3], drag: 1.2, life: [3, 6], size: [1 * scale, 1.8 * scale], grow: 2.6, c0: 2828068, c1: 987155, a: 0.6, fi: 0.18, g: -0.35 });
    ringOfDust(engine, point, scale);
    if (engine.quality < 2) engine.burst("streak", 44 * scale, { p: point, dir: UP12, cone: 1.45, sp: [10, 26], life: [0.3, 0.7], len: 0.03, c0: 16760944, c1: 8396800, g: 9.8, gnd: 2 });
    for (let index = 0; index < engine.scaled(16 * scale); index++) {
      engine.debrisPiece({ p: point, dir: UP12, cone: 1.2, sp: [3, 9], size: [0.12, 0.06, 0.1], k: [0.6, 1.6], c: chipColor || 2762274, life: 9 });
    }
    engine.decal([point[0], engine.context.groundAt(point[0], point[2]), point[2], 3 * scale, 657930, { grow: 0.15, life: 60 }]);
  }
  var FULL_TURN_DRAWN2 = 6.283;
  var WEAPON_SIZES = {
    glock: [0.35, 4, 3, 3, 0.25],
    ak: [0.6, 5, 5, 5, 0.45],
    r870: [0.95, 8, 7, 10, 0.6],
    barrett: [1.45, 6, 11, 14, 0.5]
  };
  function barrettBrake(engine, tip, direction) {
    const side = normalized([direction[2], 0, -direction[0]]);
    for (const sign of [-1, 1]) {
      const sideways = scaledBy(side, sign);
      for (let index = 0; index < engine.scaled(8); index++) {
        engine.spawn("add", { p: plusScaled(tip, side, sign * 0.06), dir: sideways, cone: 0.25, sp: [2, 5], drag: 6, life: 0.09, size: [0.25, 0.4], c0: 16760944, c1: 16736272, fi: 0 });
      }
      engine.burst("normal", 10, { p: tip, dir: normalized(plus(sideways, 0, 0.2, 0)), cone: 0.3, sp: [1.5, 3], drag: 2, life: [1.2, 2], size: [0.15, 0.25], grow: 5, c0: 9079430, a: 0.3, g: -0.2 });
    }
    for (let index = 0; index < engine.scaled(26); index++) {
      const angle = engine.random.next() * FULL_TURN_DRAWN2;
      engine.spawn("normal", { p: [tip[0] + Math.cos(angle) * 0.3, 0.05, tip[2] + Math.sin(angle) * 0.3], dir: [Math.cos(angle), 0.15, Math.sin(angle)], cone: 0.2, sp: [1.5, 3.5], drag: 2, life: [1, 1.8], size: [0.2, 0.35], grow: 3, c0: 5920075, a: 0.4 });
    }
  }
  function muzzle(engine, weapon, tip, direction) {
    const [flashSize, petals, light, smoke, length] = WEAPON_SIZES[weapon];
    engine.burst("add", 3, { p: tip, size: [flashSize * 0.45, flashSize * 0.75], life: 0.055, c0: 16774352, fi: 0 });
    for (let index = 0; index < engine.scaled(petals * 2); index++) {
      engine.spawn("add", { p: plusScaled(tip, direction, engine.random.between(0, length)), r: 0.03, size: [flashSize * 0.22, flashSize * 0.38], life: 0.06, c0: 16756816, c1: 16740384, fi: 0 });
    }
    engine.burst("streak", petals, { p: tip, dir: direction, cone: 0.55, sp: [6, 12], life: 0.05, len: 0.025, c0: 16765056 });
    if (weapon === "barrett") barrettBrake(engine, tip, direction);
    engine.burst("normal", smoke, { p: tip, dir: direction, cone: 0.45, sp: [0.4, 1.6], drag: 2.2, life: [1, 2.2], size: [0.06, 0.14], grow: 6, c0: 9079430, c1: 5592666, a: 0.22, g: -0.25, fi: 0.05 });
    engine.flash([tip, 16760944, light, 0.05, 10]);
  }
  function casing(engine, port, type) {
    const size = type === "shell" ? [0.03, 0.03, 0.07] : type === "50" ? [0.024, 0.024, 0.13] : [0.014, 0.014, 0.05];
    engine.debrisPiece({ p: port, dir: normalized([0.8, 0.6, 0.2]), cone: 0.3, sp: [1.6, 2.6], size, c: type === "shell" ? 11872286 : 13214282, spin: 20, bounce: 0.45, life: 20 });
  }
  var MACROS = {
    blood_hit: ({ engine }, [point, direction, age, scale]) => bloodHit(engine, point, direction, age, scale),
    impact: ({ engine }, [material2, point, normal, scale, age]) => impact(engine, material2, point, normal, scale, age),
    fire_emit: ({ engine, dt }, [key, centre, radius, factor, options]) => fireEmit(engine, key, dt, centre, radius, factor, options),
    explode: ({ engine, cameraPosition }, [point, scale, chipColor]) => explode(engine, point, scale, cameraPosition, chipColor),
    muzzle: ({ engine }, [weapon, tip, direction]) => muzzle(engine, weapon, tip, direction),
    casing: ({ engine }, [port, type]) => casing(engine, port, type),
    chips: ({ engine }, [point, direction, count, spread]) => chips(engine, point, direction, count, spread),
    spark_at: ({ engine }, [point, direction, count, spread]) => sparkAt(engine, point, direction, count, spread),
    rust_at: ({ engine }, [point, count]) => rustAt(engine, point, count),
    bodywork_impact: ({ engine }, [point, normal, direction, bore, paint2, metal]) => bodyworkImpact(engine, point, normal, bodyworkHitOf({ direction, bore, paint: paint2, metal }))
  };
  var DEFAULT_DIRECTION2 = [0, 0, -1];
  var DEFAULT_NORMAL = [0, 1, 0];
  var SCREEN_FIELDS = {
    shake: "shake",
    white: "white",
    red: "red",
    dirL: "directionLeft",
    dirR: "directionRight",
    chroma: "chroma",
    desat: "desat",
    gas: "gas",
    beat: "beat"
  };
  var EffectInstance = class {
    constructor(deps) {
      __publicField(this, "deps", deps);
      __publicField(this, "variables", /* @__PURE__ */ new Map());
      __publicField(this, "def");
      __publicField(this, "param", 0);
      __publicField(this, "fresh", false);
      __publicField(this, "time", 0);
      __publicField(this, "elapsed", 0);
      __publicField(this, "setup", {});
      __publicField(this, "dt", 0);
      __publicField(this, "index", 0);
      __publicField(this, "schedule", createSchedule());
      __publicField(this, "host");
      __publicField(this, "context");
      const instance = () => this;
      this.host = {
        engine: deps.engine,
        camera: deps.view,
        variables: this.variables,
        get param() {
          return instance().param;
        },
        get time() {
          return instance().time;
        },
        after: (seconds, action) => this.schedule.at(seconds, action)
      };
      this.context = {
        get random() {
          return deps.engine.random;
        },
        get param() {
          return instance().param;
        },
        get time() {
          return instance().time;
        },
        get dt() {
          return instance().dt;
        },
        get index() {
          return instance().index;
        },
        variables: this.variables,
        scaled: (count) => deps.engine.scaled(count),
        query: (behavior2, name, args) => deps.behavior(behavior2).query(this.host, name, args),
        get quality() {
          return deps.engine.quality;
        },
        get fresh() {
          return instance().fresh;
        },
        get direction() {
          return instance().setup.direction ?? DEFAULT_DIRECTION2;
        },
        get normal() {
          return instance().setup.normal ?? DEFAULT_NORMAL;
        },
        camera: { get position() {
          return deps.view.position;
        }, forward: (local2) => deps.view.forward(local2) }
      };
    }
    /** The effect starts (`select` + `startLoop`): the recipe's `setup` and `timeline` run now. */
    begin(def, param2, setup = {}) {
      this.def = def;
      this.param = param2 ?? def.params?.default ?? 0;
      this.elapsed = 0;
      this.fresh = true;
      this.setup = setup;
      this.restart();
    }
    /** The loop starts over (`startLoop`): timers, variables and props go back to the start. */
    restart() {
      const def = this.def;
      if (!def) return;
      this.schedule.clear();
      this.variables.clear();
      for (const [name, value] of Object.entries(this.setup.values ?? {})) this.variables.set(name, value);
      for (const behavior2 of this.deps.behaviors()) behavior2.reset(this.host);
      this.time = 0;
      this.within(() => {
        this.execute(def.setup ?? []);
        this.execute(def.timeline);
      });
      this.fresh = false;
    }
    /** The effect's part of one frame: the timers due, then the tick, then the props. The pools are aged by whoever owns the engine. */
    step(dt) {
      const def = this.def;
      this.dt = dt;
      if (def) {
        this.time += dt;
        this.elapsed += dt;
        this.within(() => {
          this.schedule.update(this.time);
          this.execute(def.tick ?? []);
        });
      }
      for (const behavior2 of this.deps.behaviors()) behavior2.update(this.host, dt, this.elapsed);
    }
    /** True once a looping effect has run its seconds, or a one-shot has nothing left to fire. */
    get finished() {
      const def = this.def;
      if (!def) return true;
      if (def.loop && def.loop > 0) return this.time >= def.loop;
      return false;
    }
    /** The recipe's own camera shake on top of the screen's (`panico` trembles the aim). */
    get tremor() {
      return this.variables.get("tremor") ?? 0;
    }
    within(action) {
      const engine = this.deps.engine;
      const previous = engine.placement;
      engine.placement = this.setup.placement;
      try {
        action();
      } finally {
        engine.placement = previous;
      }
    }
    value(expression) {
      return resolve(expression, this.context);
    }
    execute(steps) {
      for (const step of steps) this.run(step);
    }
    run(step) {
      const engine = this.deps.engine;
      switch (step.op) {
        case "burst":
          return engine.burst(step.system, this.value(step.count), this.value(step.spawn));
        case "spawn":
          return engine.spawn(step.system, this.value(step.spawn));
        case "emit":
          return engine.emit(step.key, step.system, this.value(step.rate), this.dt, () => this.value(step.spawn));
        case "mesh": {
          engine.mesh(this.value(step.spawn));
          return;
        }
        case "debris":
          return engine.debrisPiece(this.value(step.spawn));
        case "decal":
          return engine.decal(this.value(step.args));
        case "ring":
          return engine.ring(this.value(step.args));
        case "flash":
          return engine.flash(this.value(step.args));
        case "lens":
          return engine.lensBlob(...this.value(step.args));
        case "screen":
          return this.changeScreen(step);
        case "fire_light":
          return engine.fireLight(step.slot, this.value(step.point), this.value(step.intensity), this.value(step.time));
        case "fire_light_off":
          engine.lights.fire[step.slot].intensity = 0;
          return;
        case "cue":
          return this.cue(step);
        case "call":
          return MACROS[step.macro]({ engine, cameraPosition: this.deps.view.position, dt: this.dt }, this.value(step.args));
        case "at":
          return this.scheduleSteps(step);
        case "when":
          return this.execute(this.value(step.if) ? step.steps : step.otherwise ?? []);
        case "repeat":
          return this.repeat(step);
        case "set": {
          this.variables.set(step.name, this.value(step.value));
          return;
        }
        case "append": {
          this.variables.set(step.name, [...this.variables.get(step.name) ?? [], this.value(step.value)]);
          return;
        }
        case "camera":
          return this.moveView(step);
        case "post": {
          Object.assign(engine.post, this.value(step.values));
          return;
        }
        case "behavior":
          return this.deps.behavior(step.id).act(this.host, step.action, this.value(step.args));
      }
    }
    moveView(step) {
      const eye = this.value(step.eye);
      const target = this.value(step.target);
      if (step.instant) this.deps.view.place?.(eye, target);
      else this.deps.view.goTo?.(eye, target);
    }
    changeScreen(step) {
      const screen2 = this.deps.engine.screen;
      for (const [key, expression] of Object.entries(step.add ?? {})) screen2[SCREEN_FIELDS[key]] += this.value(expression);
      for (const [key, expression] of Object.entries(step.set ?? {})) screen2[SCREEN_FIELDS[key]] = this.value(expression);
      for (const [key, expression] of Object.entries(step.max ?? {})) screen2[SCREEN_FIELDS[key]] = Math.max(screen2[SCREEN_FIELDS[key]], this.value(expression));
    }
    cue(step) {
      const args = this.value(step.args);
      for (let draw = 0; draw < (step.draws ?? 0); draw++) this.deps.engine.random.next();
      this.deps.onCue?.({ cue: step.cue, args, time: this.time });
    }
    scheduleSteps(step) {
      const captured = this.index;
      this.schedule.at(this.value(step.time), () => {
        const previous = this.index;
        this.index = captured;
        this.execute(step.steps);
        this.index = previous;
      });
    }
    repeat(step) {
      const previous = this.index;
      const count = this.value(step.count);
      for (let index = 0; index < count; index++) {
        this.index = index;
        this.execute(step.steps);
      }
      this.index = previous;
    }
  };
  var ORIGIN7 = [0, 0, 0];
  var DEFAULT_HEADING = [0, 0, -1];
  var DEFAULT_MAX_INSTANCES = 48;
  var ENDLESS_SECONDS = 60;
  var positionOf2 = (follow) => {
    const source = "position" in follow ? follow.position : follow;
    return [source.x, source.y, source.z];
  };
  function paramIndex(def, param2) {
    if (typeof param2 !== "string") return param2;
    const index = def.params?.options.indexOf(param2) ?? -1;
    return index >= 0 ? index : void 0;
  }
  function yawOf(heading, direction) {
    if (!direction || direction[0] === 0 && direction[2] === 0) return 0;
    return Math.atan2(direction[0], direction[2]) - Math.atan2(heading[0], heading[2]);
  }
  function createEffectPlayer(options) {
    const { engine, view } = options;
    const factories = options.behaviors ?? WORKSHOP_BEHAVIORS;
    const streamOf = options.streamFor ?? ((seed) => lehmer(seed));
    const limit = options.maxInstances ?? DEFAULT_MAX_INSTANCES;
    const playing = [];
    let next = 0;
    function makeInstance() {
      const made = /* @__PURE__ */ new Map();
      return new EffectInstance({
        engine,
        view,
        behavior: (id) => {
          let behavior2 = made.get(id);
          if (!behavior2) {
            const make = factories[id];
            if (!make) throw new Error(`no behaviour ${id}`);
            behavior2 = make();
            made.set(id, behavior2);
          }
          return behavior2;
        },
        behaviors: () => made.values(),
        ...options.onCue ? { onCue: options.onCue } : {}
      });
    }
    function placementOf(entry) {
      const carrier = entry.carrier;
      if (carrier) return { origin: carrier.origin, anchor: entry.anchor, yaw: entry.yaw, carrier, ...carrier.orientation ? { orientation: carrier.orientation } : {} };
      const origin = entry.follow ? [entry.origin[0] + positionOf2(entry.follow)[0], entry.origin[1] + positionOf2(entry.follow)[1], entry.origin[2] + positionOf2(entry.follow)[2]] : entry.origin;
      return { origin, anchor: entry.anchor, yaw: entry.yaw, ...entry.orientation ? { orientation: entry.orientation } : {} };
    }
    function moveCarrier(entry) {
      const pose = entry.track?.();
      if (!pose || !entry.carrier) return;
      entry.carrier.origin = [pose.point[0], pose.point[1], pose.point[2]];
      if (pose.orientation) entry.carrier.orientation = pose.orientation;
    }
    function drawing(entry, action) {
      const context = engine.context;
      const shared = context.random;
      if (entry.random) context.random = entry.random;
      try {
        action();
      } finally {
        context.random = shared;
      }
    }
    return {
      play(id, point, playOptions = {}) {
        const def = options.effects[id];
        if (!def || playing.length >= limit) return null;
        const heading = def.heading ?? DEFAULT_HEADING;
        const instance = makeInstance();
        const entry = {
          handle: ++next,
          instance,
          random: playOptions.seed !== void 0 ? streamOf(playOptions.seed) : void 0,
          follow: playOptions.follow,
          origin: point,
          anchor: def.anchor ?? ORIGIN7,
          yaw: yawOf(heading, playOptions.direction),
          orientation: playOptions.orientation,
          seconds: playOptions.seconds ?? (def.loop && def.loop > 0 ? def.loop : ENDLESS_SECONDS),
          track: playOptions.track,
          carrier: playOptions.track ? { origin: point, orientation: playOptions.orientation } : void 0
        };
        playing.push(entry);
        drawing(
          entry,
          () => instance.begin(def, paramIndex(def, playOptions.param), {
            placement: placementOf(entry),
            ...playOptions.direction ? { direction: playOptions.direction } : {},
            ...playOptions.normal ? { normal: playOptions.normal } : {},
            ...playOptions.values ? { values: playOptions.values } : {}
          })
        );
        return entry.handle;
      },
      stop(handle) {
        const index = playing.findIndex((entry) => entry.handle === handle);
        if (index >= 0) playing.splice(index, 1);
      },
      update(dt) {
        for (let index = playing.length - 1; index >= 0; index--) {
          const entry = playing[index];
          const instance = entry.instance;
          moveCarrier(entry);
          instance.setup = { ...instance.setup, placement: placementOf(entry) };
          drawing(entry, () => instance.step(dt));
          if (instance.time >= entry.seconds) playing.splice(index, 1);
        }
      },
      retrack() {
        let tracked = false;
        for (const entry of playing) {
          if (!entry.carrier) continue;
          moveCarrier(entry);
          tracked = true;
        }
        return tracked;
      },
      clear() {
        playing.length = 0;
      },
      get active() {
        return playing.length;
      },
      has: (id) => id in options.effects,
      ids: () => Object.keys(options.effects)
    };
  }
  var LIGHT_REACH_FLOOR = 0.5;
  function lightReachOf(glow) {
    return LIGHT_REACH_FLOOR + (1 - LIGHT_REACH_FLOOR) * glow;
  }
  var BLAST_LIGHTS = 4;
  var FIRE_LIGHTS = 2;
  var DEFAULT_BLAST_COLOR = 16752720;
  var FIRE_GLOW_COLOR = [1, 0.42, 0.12];
  var PEAK_HOLD = 0.05;
  function createLightPool() {
    return {
      blast: Array.from({ length: BLAST_LIGHTS }, () => ({ x: 0, y: -50, z: 0, distance: 30, peak: 0, life: 1, t: 9, color: hexToRgb(DEFAULT_BLAST_COLOR), level: 0, intensity: 0 })),
      fire: Array.from({ length: FIRE_LIGHTS }, () => ({ x: 0, y: -50, z: 0, distance: 16, intensity: 0 })),
      glow: { x: 0, y: 0, z: 0, color: [1, 0.5, 0.2], intensity: 0 },
      cursor: 0
    };
  }
  function resetLightPool(pool) {
    for (const light of pool.blast) {
      light.t = 9;
      light.level = 0;
      light.intensity = 0;
    }
    pool.cursor = 0;
  }
  function lightBlast(pool, spec) {
    const light = pool.blast[pool.cursor++ % pool.blast.length];
    light.x = spec.x;
    light.y = spec.y;
    light.z = spec.z;
    light.distance = spec.distance;
    light.peak = spec.peak;
    light.life = spec.life;
    light.t = 0;
    light.color = hexToRgb(spec.color);
  }
  function largestFire(fires, skip) {
    let best = null;
    for (const fire of fires) {
      if (fire === skip) continue;
      if (best === null || fire.r > best.r) best = fire;
    }
    return best;
  }
  function updateBlastLights(pool, step) {
    let brightest = null;
    for (const light of pool.blast) {
      light.t += step.dt;
      const age = light.t / light.life;
      const level = age < 1 ? light.peak * (light.t < PEAK_HOLD ? 1 : Math.pow(1 - age, 2.2)) : 0;
      light.level = level;
      light.intensity = level * step.flashLayer;
      if (level > (brightest?.level ?? 0)) brightest = light;
    }
    return brightest;
  }
  function updateLights(pool, step) {
    const brightest = updateBlastLights(pool, step);
    const brightness = brightest?.level ?? 0;
    const first = largestFire(step.fires, null);
    const second = largestFire(step.fires, first);
    const largest = [first, second];
    for (let index = 0; index < FIRE_LIGHTS; index++) {
      const fire = largest[index];
      const light = pool.fire[index];
      if (!fire) {
        light.intensity = 0;
        continue;
      }
      light.x = fire.x;
      light.y = fire.y + Math.max(0.8, fire.r * 0.6);
      light.z = fire.z;
      const glow = fire.glow ?? 1;
      light.intensity = (1.4 + fire.r * 0.6) * (0.75 + 0.25 * Math.sin(step.clock * 17 + index * 3) + 0.1 * Math.sin(step.clock * 41)) * fire.fade * glow;
      light.distance = (10 + fire.r * 4) * lightReachOf(glow);
    }
    if (brightest && brightness > 0.05) {
      pool.glow.x = brightest.x;
      pool.glow.y = brightest.y;
      pool.glow.z = brightest.z;
      pool.glow.color[0] = srgbChannelToLinear(brightest.color[0]);
      pool.glow.color[1] = srgbChannelToLinear(brightest.color[1]);
      pool.glow.color[2] = srgbChannelToLinear(brightest.color[2]);
      pool.glow.intensity = brightness * 0.06 * step.flashLayer;
    } else if (first) {
      pool.glow.x = first.x;
      pool.glow.y = first.y + 0.5;
      pool.glow.z = first.z;
      pool.glow.color[0] = FIRE_GLOW_COLOR[0];
      pool.glow.color[1] = FIRE_GLOW_COLOR[1];
      pool.glow.color[2] = FIRE_GLOW_COLOR[2];
      pool.glow.intensity = (0.35 + first.r * 0.12) * first.fade;
    } else pool.glow.intensity = 0;
  }
  var LOD_GAME = { edges: [15, 40, 80], scales: [1, 0.5, 0.2, 0.1], radiusFactor: 1 };
  function lodScale(bands, distance, visualRadius) {
    const effective = distance - visualRadius * bands.radiusFactor;
    if (effective < bands.edges[0]) return bands.scales[0];
    if (effective < bands.edges[1]) return bands.scales[1];
    if (effective < bands.edges[2]) return bands.scales[2];
    return bands.scales[3];
  }
  var BLOOD_LIMIT = 450;
  var SCRAPE_LIMIT = 400;
  var SCORCH_VARIANTS = 3;
  var RIM_COLORS = [2829359, 3815478];
  function createMarkStore() {
    const entries = [];
    let version = 0;
    let bloodCount = 0;
    let scrapeCount = 0;
    const listeners = /* @__PURE__ */ new Set();
    return {
      entries,
      get version() {
        return version;
      },
      get bloodCount() {
        return bloodCount;
      },
      get scrapeCount() {
        return scrapeCount;
      },
      lift: 0,
      add(mark) {
        if (mark.kind === "scrape" && scrapeCount >= SCRAPE_LIMIT) {
          entries.splice(entries.findIndex((m) => m.kind === "scrape"), 1);
          scrapeCount--;
        }
        entries.push(mark);
        if (mark.kind === "blood") bloodCount++;
        if (mark.kind === "scrape") scrapeCount++;
        version++;
        for (const listener of listeners) listener({ type: "add", mark });
      },
      clear() {
        entries.length = 0;
        bloodCount = 0;
        scrapeCount = 0;
        this.lift = 0;
        version++;
        for (const listener of listeners) listener({ type: "clear" });
      },
      subscribe(listener) {
        listeners.add(listener);
        return () => {
          listeners.delete(listener);
        };
      }
    };
  }
  function nextLift(store) {
    return store.lift++ % 20;
  }
  function addScorch(store, random, x, z, radius) {
    const variant = Math.floor(random.next() * SCORCH_VARIANTS);
    const lift = 0.03 + nextLift(store) * 1e-3;
    const rotation2 = random.next() * 6;
    store.add({ kind: "scorch", x, z, radius, variant, lift, rotation: rotation2 });
  }
  function addRimRocks(store, ground, random, x, z, radius) {
    const count = Math.round(6 + radius * 7);
    for (let index = 0; index < count; index++) {
      const angle = index / count * Math.PI * 2 + random.between(-0.15, 0.15);
      const distance = radius * random.between(0.95, 1.3);
      const size = random.between(0.12, 0.26) * Math.min(1.6, 0.6 + radius * 0.4);
      const px = x + Math.cos(angle) * distance;
      const pz = z + Math.sin(angle) * distance;
      const plate = random.next() < 0.6;
      const color = RIM_COLORS[random.next() < 0.5 ? 0 : 1];
      const tiltX = random.between(-0.5, 0.5);
      const tiltZ = random.between(-0.6, 0.2);
      store.add({
        kind: "rock",
        x: px,
        y: (ground?.heightAt(px, pz) ?? 0) + size * 0.12,
        z: pz,
        scale: [size * 2, size * 0.35, size * 1.4],
        rotation: [tiltX, angle, tiltZ],
        plate,
        color
      });
    }
  }
  var GROUND_RIM_PIECES_PER_ROCK = 2;
  var GROUND_RIM_SPREAD = 0.35;
  var RIM_PIECE_REACH = Math.hypot(1, 0.7);
  function addGroundRimRocks(store, random, spec) {
    const { x, z, radius, rim } = spec;
    const count = Math.round((6 + radius * 7) * GROUND_RIM_PIECES_PER_ROCK);
    for (let index = 0; index < count; index++) {
      const angle = index / count * Math.PI * 2 + random.between(-0.15, 0.15);
      const size = random.between(0.4, 1) * (rim.maxSide / 2);
      const distance = rim.from + size * RIM_PIECE_REACH + rim.from * GROUND_RIM_SPREAD * random.next();
      const px = x + Math.cos(angle) * distance;
      const pz = z + Math.sin(angle) * distance;
      const plate = random.next() < 0.6;
      const rgb2 = rim.tone();
      const tiltX = random.between(-0.5, 0.5);
      const tiltZ = random.between(-0.6, 0.2);
      store.add({
        kind: "rock",
        x: px,
        y: rim.heightAt(px, pz) + size * 0.12,
        z: pz,
        scale: [size * 2, size * 0.35, size * 1.4],
        rotation: [tiltX, angle, tiltZ],
        plate,
        color: rgbToHex(rgb2),
        rgb: rgb2
      });
    }
  }
  var rgbToHex = (rgb2) => rgb2.reduce((hex, channel) => {
    const linear = Math.min(1, Math.max(0, channel));
    const srgb = linear <= 31308e-7 ? linear * 12.92 : 1.055 * linear ** (1 / 2.4) - 0.055;
    return hex << 8 | Math.round(srgb * 255);
  }, 0);
  function addCrater(store, ground, random, spec) {
    ground?.dent(random, spec.x, spec.z, spec.radius, spec.depth);
    if (!spec.marks) return;
    const rotation2 = random.next() * 6;
    store.add({ kind: "dirt", x: spec.x, z: spec.z, radius: spec.radius * 1.02, lift: 0.045, rotation: rotation2 });
    if (spec.rim) addGroundRimRocks(store, random, { x: spec.x, z: spec.z, radius: spec.radius, rim: spec.rim });
    else addRimRocks(store, ground, random, spec.x, spec.z, spec.radius);
  }
  function addBloodSplat(store, ground, random, spec) {
    if (store.bloodCount > BLOOD_LIMIT) return;
    const y = (ground?.heightAt(spec.x, spec.z) ?? 0) + 0.03 + nextLift(store) * 8e-4;
    const scaleX = spec.radius * random.between(1.6, 2.4);
    const scaleZ = spec.radius * random.between(1.2, 2);
    store.add({ kind: "blood", x: spec.x, y, z: spec.z, scaleX, scaleZ, rotation: random.next() * 6 });
  }
  function addScrape(store, spec) {
    store.add({ kind: "scrape", ...spec, y: spec.y + 2e-3 + nextLift(store) * 2e-4 });
  }
  var RESTITUTION = -0.32;
  var GROUND_FRICTION = 0.5;
  var REST_SPEED = 0.6;
  var REST_SLIDE = 0.5;
  var TRAIL_SECONDS = 1.8;
  var TRAIL_STEP = 0.025;
  var QUARTER_TURN3 = Math.PI / 2;
  var TOP_FACING = 0.7;
  var MOVE2 = { x0: 0.5, y0: 0.5, z0: 0.5, x1: 0.5, y1: 0.5, z1: 0.5, pad: 0.5, inner: -0.5, bodies: true };
  var SEAT = 0.9;
  var LAB_FLOOR = 0.45;
  var OWN = { x: 0, y: 0, z: 0 };
  var OTHER = { x: 0, y: 0, z: 0 };
  function restingHeight(core, chunk, halfHeight) {
    let height = halfHeight * SEAT + core.groundAt(chunk.x, chunk.z);
    worldHalfExtents(chunk, OWN);
    for (const other of core.chunks.items) {
      if (other === chunk || !other.rest || other.restRule !== "face") continue;
      worldHalfExtents(other, OTHER);
      if (Math.abs(other.x - chunk.x) >= OWN.x + OTHER.x || Math.abs(other.z - chunk.z) >= OWN.z + OTHER.z) continue;
      height = Math.max(height, other.y + OTHER.y + halfHeight);
    }
    return height;
  }
  function bounce(core, chunk, floor2) {
    chunk.y = floor2;
    if (chunk.blood && !chunk.splat && core.layers.mark) {
      chunk.splat = true;
      addBloodSplat(core.marks, core.ground, chunk.rng, { x: chunk.x, z: chunk.z, radius: chunk.rng.between(0.06, 0.13) });
    }
    chunk.vy *= RESTITUTION;
    chunk.vx *= GROUND_FRICTION;
    chunk.vz *= GROUND_FRICTION;
    chunk.ax *= GROUND_FRICTION;
    chunk.ay *= GROUND_FRICTION;
    chunk.az *= GROUND_FRICTION;
    if (Math.abs(chunk.vy) < REST_SPEED && Math.hypot(chunk.vx, chunk.vz) < REST_SLIDE) {
      chunk.rest = true;
      if (chunk.restRule === "labQuarterTurn") snapToQuarterTurn(chunk, QUARTER_TURN3);
      else chunk.y = restingHeight(core, chunk, layOnFace(chunk));
    }
  }
  var chunkPad = (chunk) => Math.max(chunk.sx, chunk.sy, chunk.sz) * 0.45;
  var chunkMeetsBodies = (chunk) => meetsBodies(Infinity, Math.max(chunk.sx, chunk.sy, chunk.sz));
  function hitFace(chunk, out) {
    chunk.x = out.x;
    chunk.y = out.y;
    chunk.z = out.z;
    const into = chunk.vx * out.nx + chunk.vy * out.ny + chunk.vz * out.nz;
    if (into >= 0) return;
    const tx = chunk.vx - into * out.nx;
    const ty = chunk.vy - into * out.ny;
    const tz = chunk.vz - into * out.nz;
    const back = into * RESTITUTION;
    chunk.vx = tx * GROUND_FRICTION + back * out.nx;
    chunk.vy = ty * GROUND_FRICTION + back * out.ny;
    chunk.vz = tz * GROUND_FRICTION + back * out.nz;
    chunk.ax *= GROUND_FRICTION;
    chunk.ay *= GROUND_FRICTION;
    chunk.az *= GROUND_FRICTION;
    if (out.ny > TOP_FACING && Math.abs(back) < REST_SPEED && Math.sqrt(tx * tx + tz * tz) * GROUND_FRICTION < REST_SLIDE) {
      chunk.rest = true;
      if (chunk.restRule === "labQuarterTurn") snapToQuarterTurn(chunk, QUARTER_TURN3);
      else chunk.y = (out.d - out.nx * chunk.x - out.nz * chunk.z) / out.ny + layOnFace(chunk);
    }
  }
  function leaveTrail(core, chunk, dt) {
    chunk.trail -= dt;
    if (chunk.trail > 0) return;
    chunk.trail = TRAIL_STEP;
    const random = chunk.rng;
    addSpark(core, {
      x: chunk.x,
      y: chunk.y,
      z: chunk.z,
      vx: chunk.vx * 0.15,
      vy: chunk.vy * 0.15,
      vz: chunk.vz * 0.15,
      life: random.between(0.25, 0.45),
      w: 0.05 + chunk.sx * 0.2,
      st: 0.05,
      kind: 0,
      g: 0,
      drag: 1,
      source: chunk.source
    });
    if (random.next() < 0.25) {
      addPuff(core, random, { x: chunk.x, y: chunk.y, z: chunk.z, s0: 0.04, s1: 0.14 + chunk.sx * 0.3, sg: 0.15, life: random.between(1, 1.6), drag: 2, buoy: 0.6, color: SMOKE_COLORS.grey, kind: 0, source: chunk.source });
    }
  }
  function updateChunks(core, dt) {
    const confiner = core.confiner;
    const confining = !confiner.empty;
    const chunks = core.chunks.items;
    for (let index = 0; index < chunks.length; index++) {
      const chunk = chunks[index];
      chunk.t += dt;
      if (chunk.rest) continue;
      MOVE2.x0 = chunk.x;
      MOVE2.y0 = chunk.y;
      MOVE2.z0 = chunk.z;
      chunk.vy -= core.gravity * dt;
      chunk.x += chunk.vx * dt;
      chunk.y += chunk.vy * dt;
      chunk.z += chunk.vz * dt;
      chunk.rx += chunk.ax * dt;
      chunk.ry += chunk.ay * dt;
      chunk.rz += chunk.az * dt;
      if (confining) {
        MOVE2.x1 = chunk.x;
        MOVE2.y1 = chunk.y;
        MOVE2.z1 = chunk.z;
        MOVE2.pad = chunkPad(chunk);
        MOVE2.bodies = chunkMeetsBodies(chunk);
        if (confiner.confineMove(MOVE2, dt)) hitFace(chunk, confiner.out);
      }
      const floor2 = (chunk.restRule === "labQuarterTurn" ? chunk.sy * LAB_FLOOR : halfHeightOf(chunk) * SEAT) + core.groundAt(chunk.x, chunk.z);
      if (chunk.y < floor2) bounce(core, chunk, floor2);
      if (chunk.hot && chunk.t < TRAIL_SECONDS && core.layers.smoke) leaveTrail(core, chunk, dt);
    }
  }
  function createRingPool(capacity) {
    return new OrderedPool(capacity, () => ({ x: 0, z: 0, y0: 0, rise: 0, rk: 0, R0: 0, R1: 0, r: 0, roll: 0, t: 0, life: 0 }));
  }
  function ageOrKeep4(ring2, dt) {
    ring2.t += dt;
    return ring2.t <= ring2.life + 1;
  }
  function updateRings(pool, dt) {
    pool.compact(ageOrKeep4, dt);
  }
  function spawnRing(pool, spec) {
    const ring2 = pool.acquire();
    ring2.x = spec.x;
    ring2.z = spec.z;
    ring2.y0 = spec.y0;
    ring2.rise = spec.rise;
    ring2.rk = spec.rk;
    ring2.R0 = spec.R0;
    ring2.R1 = spec.R1;
    ring2.r = spec.r;
    ring2.roll = spec.roll;
    ring2.t = 0;
    ring2.life = spec.life;
    return ring2;
  }
  var DEFAULT_DURATION = 0.3;
  var SHELL_GROWTH_SECONDS = 0.12;
  var SHELL_FADE_SECONDS = 0.16;
  var PUSH_BAND = 0.8;
  var PUSH_CEILING = 3;
  var PUSH_AGE_LIMIT = 2;
  function createShockPool(capacity) {
    return new OrderedPool(capacity, () => ({ x: 0, y: 0, z: 0, Rs: 0, Rg: 0, t: 0, dur: DEFAULT_DURATION, shellScale: 0, shellAlpha: 0, ringScale: 0, ringAlpha: 0 }));
  }
  function spawnShock(pool, spec) {
    const shock = pool.acquire();
    shock.x = spec.x;
    shock.y = spec.y;
    shock.z = spec.z;
    shock.Rs = spec.shellRadius;
    shock.Rg = spec.groundRadius;
    shock.t = 0;
    shock.dur = spec.duration || DEFAULT_DURATION;
    shock.shellScale = 0;
    shock.shellAlpha = 0;
    shock.ringScale = 0;
    shock.ringAlpha = 0;
    return shock;
  }
  function pushPuffs(puffs, shock, reach, dt, age) {
    for (const puff3 of puffs) {
      if (puff3.ring || puff3.t > PUSH_AGE_LIMIT) continue;
      const dx = puff3.x - shock.x;
      const dz = puff3.z - shock.z;
      const distance = Math.hypot(dx, dz) + 1e-3;
      if (Math.abs(distance - reach) < PUSH_BAND && puff3.y < PUSH_CEILING) {
        const strength = 4 * dt * (1 - age);
        puff3.vx += dx / distance * strength * 6;
        puff3.vz += dz / distance * strength * 6;
      }
    }
  }
  function updateShocks(pool, puffs, dt) {
    for (let index = pool.items.length - 1; index >= 0; index--) {
      const shock = pool.items[index];
      shock.t += dt;
      const age = shock.t / shock.dur;
      const shellEase = 1 - Math.pow(1 - Math.min(1, shock.t / SHELL_GROWTH_SECONDS), 3);
      shock.shellScale = Math.max(0.01, shock.Rs * shellEase);
      shock.shellAlpha = Math.max(0, 1 - shock.t / SHELL_FADE_SECONDS) * 0.9;
      const ringEase = 1 - Math.pow(1 - Math.min(1, age), 2.2);
      shock.ringScale = Math.max(0.01, shock.Rg * ringEase);
      shock.ringAlpha = Math.max(0, 1 - age) * 0.85;
      pushPuffs(puffs, shock, shock.Rg * ringEase, dt, age);
      if (age >= 1) pool.removeAt(index);
    }
  }
  var DEFAULT_LIGHT = 40;
  var DEFAULT_LIGHT_LIFE = 0.45;
  var DEFAULT_LIGHT_COLOR = 16752720;
  var DEFAULT_FLASH_INTENSITY = 6;
  var DEFAULT_SHOCK_DURATION = 0.32;
  var DEFAULT_CHUNK_COLOR = 4670013;
  var ROCK_COLORS = [2829359, 4864556];
  var SCRATCH = createVec3();
  var GROUND_BLAST_HEIGHT = 1.2;
  var GROUND_PIECE_MAX_SIDE = 0.14;
  var GROUND_LANDING_SPREAD = 2.4;
  var GROUND_PIECE_MIN_RISE = 3;
  var GROUND_PIECE_LIFT = 0.1;
  var GROUND_PIECES_PER_CHUNK = 1.5;
  var GROUND_PIECES_PER_RIM_ROCK = 2;
  var GROUND_TONE_LOW = 0.85;
  var GROUND_TONE_HIGH = 1.15;
  function pick2(random, items) {
    return items[Math.floor(random.next() * items.length)];
  }
  function composeFlash(context) {
    const { core, def, x, y, z, size } = context;
    if (!core.layers.flash) return;
    const flash2 = def.flash;
    const light = { x, y: y + size * 0.6, z, peak: (flash2.light || DEFAULT_LIGHT) * 0.7, distance: (def.injury || 10) * 2.4, life: flash2.life || DEFAULT_LIGHT_LIFE, color: flash2.color || DEFAULT_LIGHT_COLOR };
    core.trace?.light?.(light);
    lightBlast(core.lights, light);
    core.spawned.lights++;
    const blinding = flash2.blinding === true;
    addGlow(core, { x, y: y + size * 0.4, z, s: size * 1.4, s1: size * 3.2, i: flash2.intensity || DEFAULT_FLASH_INTENSITY, life: 0.22, color: [1, 0.92, 0.75], curve: 2.5 });
    if (!blinding) addGlow(core, { x, y: y + size * 0.5, z, s: size * 2.2, s1: size * 3.6, i: 2.2, life: def.fuel ? 1.4 : 0.6, color: [1, 0.45, 0.15], curve: 1.6 });
    if (core.reducedMotion) return;
    const distance = context.cameraDistance;
    const screen2 = core.screen;
    if (distance < 15) {
      screen2.flash = Math.max(screen2.flash, (blinding ? 1 : 0.32) * (1 - distance / 15));
      screen2.flashDecay = blinding ? 0.55 : 7;
    }
    if (blinding && distance < 40) {
      screen2.flash = Math.max(screen2.flash, 1);
      screen2.flashDecay = 0.5;
    }
  }
  var BIRTH = { x0: 0, y0: 0, z0: 0, x1: 0, y1: 0, z1: 0, pad: 0, inner: -1, bodies: true };
  function bornFrom(core, puff3, ox, oy, oz) {
    const confiner = core.confiner;
    if (confiner.empty) return;
    BIRTH.x0 = ox;
    BIRTH.y0 = oy;
    BIRTH.z0 = oz;
    BIRTH.x1 = puff3.x;
    BIRTH.y1 = puff3.y;
    BIRTH.z1 = puff3.z;
    BIRTH.pad = puff3.s0 * PAD_OF_SIZE;
    BIRTH.bodies = puff3.bodies;
    if (!confiner.confineMove(BIRTH, 0)) return;
    const out = confiner.out;
    puff3.x = out.x;
    puff3.y = out.y;
    puff3.z = out.z;
    slideInto(out, puff3);
  }
  function chunkBornFrom(core, chunk, ox, oy, oz) {
    const confiner = core.confiner;
    if (confiner.empty) return;
    BIRTH.x0 = ox;
    BIRTH.y0 = oy;
    BIRTH.z0 = oz;
    BIRTH.x1 = chunk.x;
    BIRTH.y1 = chunk.y;
    BIRTH.z1 = chunk.z;
    BIRTH.pad = chunkPad(chunk);
    BIRTH.bodies = chunkMeetsBodies(chunk);
    if (confiner.confineMove(BIRTH, 0)) hitFace(chunk, confiner.out);
  }
  function composeFireballs(context) {
    const { core, def, random, x, y, z, size, scale, direction } = context;
    if (!core.layers.fire || !def.fireballs) return;
    const count = Math.round(def.fireballs * Math.max(scale, 0.35));
    const fuel = def.fuel === true;
    const heat = def.heat ?? 1;
    for (let index = 0; index < count; index++) {
      const d = random.direction(SCRATCH);
      d.y = fuel ? Math.abs(d.y) * 0.5 + 0.05 : Math.abs(d.y) * 0.8 + 0.1;
      if (direction) normalize(addScaled(d, direction, def.directionBias ?? 1.2));
      const speed = size * random.between(4.5, 7.5) * (fuel ? 0.75 : 1);
      const s1 = size * random.between(0.42, 0.62);
      const sg = size * random.between(0.12, 0.22);
      const life = random.between(def.smoke.life * 0.7, def.smoke.life);
      const h0 = random.between(1.05, 1.35) * heat;
      const hl = fuel ? random.between(0.8, 1.4) * (def.heatLifeScale ?? 1) : random.between(0.22, 0.42);
      const fireball = addPuff(core, random, {
        x: x + d.x * size * 0.15,
        y: y + size * 0.25 + d.y * size * 0.1,
        z: z + d.z * size * 0.15,
        vx: d.x * speed,
        vy: d.y * speed + (fuel ? size * 1.4 : size * 0.6),
        vz: d.z * speed,
        s0: size * 0.22,
        s1,
        sg,
        gk: 9,
        life,
        h0,
        hl,
        drag: fuel ? 4.2 : 6.5,
        buoy: fuel ? 2.2 : 1.2,
        color: context.smokeColor,
        kind: 0
      });
      bornFrom(core, fireball, x, y, z);
    }
  }
  function composeSmoke(context) {
    const { core, def, random, x, y, z, size, scale } = context;
    if (!core.layers.smoke || !def.smoke.count) return;
    const count = Math.round(def.smoke.count * Math.max(scale, 0.3));
    for (let index = 0; index < count; index++) {
      const d = random.direction(SCRATCH);
      d.y = Math.abs(d.y);
      const vy2 = size * random.between(0.6, 2.2);
      const s1 = size * random.between(0.55, 0.85);
      const sg = size * random.between(0.18, 0.3);
      const life = random.between(def.smoke.life * 0.7, def.smoke.life * 1.1);
      const smoke = addPuff(core, random, {
        x: x + d.x * size * 0.6,
        y: y + size * 0.4 + d.y * size * 0.5,
        z: z + d.z * size * 0.6,
        vx: d.x * size * 2.4,
        vy: vy2,
        vz: d.z * size * 2.4,
        s0: size * 0.25,
        s1,
        sg,
        gk: 4,
        life,
        h0: 0.32,
        hl: 0.25,
        drag: 3,
        buoy: 0.45,
        color: context.smokeColor,
        kind: def.smoke.kind ?? 0
      });
      bornFrom(core, smoke, x, y, z);
    }
  }
  function composeShock(context) {
    const { core, def, x, y, z, size, scale } = context;
    if (!core.layers.shock || def.shock === false || !(scale > 0.15)) return;
    const duration = def.shock ? def.shock.duration : DEFAULT_SHOCK_DURATION;
    const spec = { x, y: y + size * 0.3, z, shellRadius: def.lethal * 0.9, groundRadius: def.injury * 0.6, duration };
    core.trace?.shock?.(spec);
    spawnShock(core.shocks, spec);
  }
  function composeDust(context) {
    const { core, def, random, x, y, z, size, scale } = context;
    if (!core.layers.smoke || !def.dust.count || !(scale > 0.15)) return;
    const count = Math.round(def.dust.count * scale);
    const color = hexToLinearRgb(def.dust.color);
    const cone = def.cone;
    for (let index = 0; index < count; index++) {
      let angle = random.next() * Math.PI * 2;
      if (cone) angle = coneAngle(context) + random.between(-cone.half, cone.half);
      const speed = random.between(0.6, 1) * def.injury * (cone ? 1.6 : 0.9);
      const vy2 = random.between(0.2, 1.2);
      const s1 = size * random.between(0.5, 0.8);
      const sg = size * random.between(0.2, 0.35);
      const life = random.between(2.2, 4);
      const dust = addPuff(core, random, {
        x: x + Math.cos(angle) * 0.3,
        y: 0.15,
        z: z + Math.sin(angle) * 0.3,
        vx: Math.cos(angle) * speed,
        vy: vy2,
        vz: Math.sin(angle) * speed,
        s0: size * 0.2,
        s1,
        sg,
        gk: 5,
        life,
        drag: 3.6,
        buoy: 0.2,
        color,
        kind: 1
      });
      bornFrom(core, dust, x, y, z);
    }
  }
  function coneAngle(context) {
    const cone = context.def.cone;
    if (!cone) return 0;
    return context.direction ? Math.atan2(context.direction.z, context.direction.x) : cone.angle;
  }
  function sparkDirection(context) {
    const { def, random, direction } = context;
    const cone = def.cone;
    if (cone) {
      const angle = coneAngle(context) + random.between(-cone.half, cone.half);
      SCRATCH.x = Math.cos(angle);
      SCRATCH.y = random.between(-0.05, 0.25);
      SCRATCH.z = Math.sin(angle);
      return SCRATCH;
    }
    const d = random.direction(SCRATCH);
    d.y = Math.abs(d.y) * 0.9 + 0.05;
    if (direction) normalize(addScaled(d, direction, def.directionBias ?? 1));
    return d;
  }
  function composeEmbers(context) {
    const { core, def, random, x, y, z, size, scale } = context;
    const embers = def.shrapnel.embers;
    if (!embers) return;
    for (let index = 0; index < embers * scale; index++) {
      const d = random.direction(SCRATCH);
      d.y = Math.abs(d.y);
      const vx2 = d.x * random.between(2, 6);
      const vy2 = random.between(3, 8);
      const vz2 = d.z * random.between(2, 6);
      addSpark(core, { x, y: y + size * 0.5, z, vx: vx2, vy: vy2, vz: vz2, life: random.between(1.2, 2.6), w: 0.04, st: 0.02, kind: 4, drag: 1.6, g: 2.5 });
    }
  }
  function composeShrapnel(context) {
    const { core, def, random, x, y, z, size, scale } = context;
    if (!core.layers.shrapnel || !def.shrapnel.count) return;
    const count = Math.round(def.shrapnel.count * scale);
    for (let index = 0; index < count; index++) {
      const d = sparkDirection(context);
      const speed = def.shrapnel.speed * random.between(0.45, 1);
      addSpark(core, {
        x: x + d.x * 0.1,
        y: y + size * 0.25,
        z: z + d.z * 0.1,
        vx: d.x * speed,
        vy: d.y * speed,
        vz: d.z * speed,
        life: random.between(0.35, 1.1),
        w: def.shrapnel.width ?? 0.035,
        st: 0.03,
        kind: def.shrapnel.kind,
        drag: def.shrapnel.kind === 1 ? 0.15 : 0.9
      });
    }
    composeEmbers(context);
  }
  function groundDebrisUnder(core, x, y, z) {
    if (!core.groundDebrisAt || core.marklessAt?.(x, z) || y - core.groundAt(x, z) >= GROUND_BLAST_HEIGHT) return void 0;
    const ground = core.groundDebrisAt(x, z);
    return ground && ground.colors.length > 0 ? ground : void 0;
  }
  var holeRadiusOf = (def) => Math.max(def.mark.crater ?? 0, def.visualRadius);
  function groundTone(random, ground) {
    const [r, g, b] = pick2(random, ground.colors);
    const tone = random.between(GROUND_TONE_LOW, GROUND_TONE_HIGH);
    return [r * tone, g * tone, b * tone];
  }
  function landingThrow(context, from, angle, rise, distance) {
    const { core, x, z } = context;
    const cos2 = Math.cos(angle);
    const sin2 = Math.sin(angle);
    const drop = Math.max(0, from.y - core.groundAt(x + cos2 * distance, z + sin2 * distance));
    const seconds = (rise + Math.sqrt(rise * rise + 2 * core.gravity * drop)) / core.gravity;
    const out = Math.max(0, distance - Math.hypot(from.x - x, from.z - z)) / seconds;
    return { vx: cos2 * out, vy: rise, vz: sin2 * out };
  }
  function landingDistance(context) {
    const hole = holeRadiusOf(context.def);
    return hole * (1 + (GROUND_LANDING_SPREAD - 1) * context.random.next() ** 1.5);
  }
  function composeGroundDebris(context, ground) {
    const { core, def, random, x, y, z, scale, direction } = context;
    const chunks = def.chunks;
    const isCasing = chunks.casing === true;
    const count = Math.round(chunks.count * (scale >= 1 ? 1 : 0.5) * (isCasing ? 1 : GROUND_PIECES_PER_CHUNK));
    for (let index = 0; index < count; index++) {
      const d = random.direction(SCRATCH);
      d.y = Math.abs(d.y) * 0.9 + 0.2;
      if (direction) normalize(addScaled(d, direction, 0.8));
      const speed = random.between(4, 11) * (chunks.speed ?? 1);
      const s = isCasing ? random.between(0.07, 0.2) * (chunks.size ?? 1) : random.between(0.4, 1) * (GROUND_PIECE_MAX_SIDE / 1.6);
      const plate = chunks.plate ? random.next() < 0.6 : random.next() < 0.15;
      const sy = plate ? s * 0.3 : s * random.between(0.6, 1);
      const color = isCasing ? hexToRgb(chunks.colors.length > 0 ? pick2(random, chunks.colors) : DEFAULT_CHUNK_COLOR) : groundTone(random, ground);
      const hot = random.next() < chunks.hot && isCasing;
      const from = { x: x + d.x * 0.2, y: 0, z: z + d.z * 0.2 };
      from.y = Math.max(y + 0.2, core.groundAt(from.x, from.z) + GROUND_PIECE_LIFT);
      const angle = Math.hypot(d.x, d.z) > 1e-6 ? Math.atan2(d.z, d.x) : random.next() * Math.PI * 2;
      const thrown = landingThrow(context, from, angle, Math.max(GROUND_PIECE_MIN_RISE, d.y * speed + 2), landingDistance(context));
      const chunk = addChunk(core, random, { ...from, ...thrown, sx: plate ? s * 1.6 : s, sy, sz: plate ? s * 1.1 : s, color, plate, hot });
      chunkBornFrom(core, chunk, x, y, z);
    }
  }
  function composeDebris(context) {
    const { core, def, random, x, y, z, scale, direction } = context;
    const chunks = def.chunks;
    if (!core.layers.shrapnel || !chunks.count || scale < 0.5) return;
    if (context.ground) {
      composeGroundDebris(context, context.ground);
      return;
    }
    const count = Math.round(chunks.count * (scale >= 1 ? 1 : 0.5));
    for (let index = 0; index < count; index++) {
      const d = random.direction(SCRATCH);
      d.y = Math.abs(d.y) * 0.9 + 0.2;
      if (direction) normalize(addScaled(d, direction, 0.8));
      const speed = random.between(4, 11) * (chunks.speed ?? 1);
      const s = random.between(0.07, 0.2) * (chunks.size ?? 1);
      const plate = chunks.plate ? random.next() < 0.6 : random.next() < 0.15;
      const sy = plate ? s * 0.3 : s * random.between(0.6, 1);
      const color = hexToRgb(chunks.colors.length > 0 ? pick2(random, chunks.colors) : DEFAULT_CHUNK_COLOR);
      const hot = random.next() < chunks.hot;
      const chunk = addChunk(core, random, {
        x: x + d.x * 0.2,
        y: y + 0.2,
        z: z + d.z * 0.2,
        vx: d.x * speed,
        vy: d.y * speed + 2,
        vz: d.z * speed,
        sx: plate ? s * 1.6 : s,
        sy,
        sz: plate ? s * 1.1 : s,
        color,
        plate,
        hot
      });
      chunkBornFrom(core, chunk, x, y, z);
    }
  }
  function composeGroundRim(context, ground) {
    const { core, random, x, y, z } = context;
    const radius = context.def.mark.crater ?? 0;
    const count = Math.round((4 + radius * 4) * GROUND_PIECES_PER_RIM_ROCK);
    for (let index = 0; index < count; index++) {
      const angle = random.next() * Math.PI * 2;
      const s = random.between(0.4, 1) * (GROUND_PIECE_MAX_SIDE / 1.6);
      const from = { x: x + Math.cos(angle) * 0.3, y: 0, z: z + Math.sin(angle) * 0.3 };
      from.y = core.groundAt(from.x, from.z) + GROUND_PIECE_LIFT;
      const thrown = landingThrow(context, from, angle, random.between(4, 10), landingDistance(context));
      const chunk = addChunk(core, random, { ...from, ...thrown, sx: s * 1.6, sy: s * 0.5, sz: s * 1.2, color: groundTone(random, ground), plate: true });
      chunkBornFrom(core, chunk, x, y, z);
    }
  }
  function composeRimDebris(context) {
    const { core, random, x, y, z } = context;
    const radius = context.def.mark.crater ?? 0;
    if (!core.layers.shrapnel) return;
    if (context.ground) {
      composeGroundRim(context, context.ground);
      return;
    }
    const speedScale = context.def.chunks.speed ?? 1;
    const count = Math.round(4 + radius * 4);
    for (let index = 0; index < count; index++) {
      const angle = random.next() * Math.PI * 2;
      const speed = random.between(3, 8) * speedScale;
      const s = random.between(0.12, 0.28);
      const vy2 = random.between(4, 10);
      const color = hexToRgb(random.next() < 0.6 ? ROCK_COLORS[0] : ROCK_COLORS[1]);
      const chunk = addChunk(core, random, {
        x: x + Math.cos(angle) * 0.3,
        y: 0.1,
        z: z + Math.sin(angle) * 0.3,
        vx: Math.cos(angle) * speed * 0.6,
        vy: vy2,
        vz: Math.sin(angle) * speed * 0.6,
        sx: s * 1.6,
        sy: s * 0.35,
        sz: s * 1.2,
        color,
        plate: true
      });
      chunkBornFrom(core, chunk, x, y, z);
    }
  }
  function composeMushroom(context, spec) {
    const { core, random, x, y, z } = context;
    core.trace?.mushroom?.(x, y, z, spec);
    const color = spec.color !== void 0 ? hexToLinearRgb(spec.color) : SMOKE_COLORS.black;
    const ring2 = spawnRing(core.rings, {
      x,
      z,
      y0: y + spec.height * 0.15,
      rise: spec.height,
      rk: spec.riseRate ?? 0.55,
      R0: spec.radius * 0.3,
      R1: spec.radius,
      r: spec.radius * 0.42,
      roll: spec.roll ?? 2.4,
      life: spec.life || 7
    });
    const lod = core.clock.lod;
    const count = Math.round((spec.count || 40) * Math.max(lod, 0.4));
    for (let index = 0; index < count; index++) {
      const s1 = spec.radius * random.between(0.35, 0.5);
      const life = random.between(ring2.life * 0.75, ring2.life);
      const h0 = random.between(1, 1.25);
      const hl = random.between(0.9, 1.6);
      const puff3 = addPuff(core, random, { x, y, z, s0: spec.radius * 0.2, s1, sg: spec.radius * 0.06, gk: 3, life, h0, hl, color, kind: 0 });
      puff3.ring = ring2;
      puff3.ph = random.next() * Math.PI * 2;
      puff3.th = random.next() * Math.PI * 2;
    }
    const stemCount = Math.round((spec.stem || 18) * Math.max(lod, 0.4));
    for (let index = 0; index < stemCount; index++) {
      const spread = random.next() * 0.6;
      const px = x + random.between(-0.4, 0.4) * spec.radius * 0.2;
      const pz = z + random.between(-0.4, 0.4) * spec.radius * 0.2;
      const vx2 = random.between(-0.3, 0.3);
      const vy2 = spec.height * random.between(0.6, 1.4) * (1 - spread);
      const vz2 = random.between(-0.3, 0.3);
      const s1 = spec.radius * random.between(0.22, 0.32);
      const life = random.between(3, 5);
      const h0 = random.between(0.9, 1.2);
      const hl = random.between(0.6, 1.1);
      addPuff(core, random, { x: px, y: y + 0.3, z: pz, vx: vx2, vy: vy2, vz: vz2, s0: spec.radius * 0.12, s1, sg: spec.radius * 0.05, gk: 4, life, h0, hl, drag: 1.2, buoy: 0.5, color });
    }
  }
  function composeAfterEffects(context) {
    const { core, def, random, x, y, z } = context;
    const mark = def.mark;
    const keepsMarks = !core.marklessAt?.(x, z);
    if (keepsMarks && mark.crater && mark.dent && y < 1.2 && (core.cratersAt?.(x, z) ?? true)) {
      core.emit({ type: "crater", x, z, radius: mark.crater, depth: mark.dent });
      core.trace?.crater?.(x, z, mark.crater, mark.dent);
      const ground = context.ground;
      const rim = ground && {
        from: holeRadiusOf(def),
        maxSide: GROUND_PIECE_MAX_SIDE,
        heightAt: (px, pz) => core.groundAt(px, pz),
        tone: () => groundTone(random, ground)
      };
      addCrater(core.marks, core.ground, random, { x, z, radius: mark.crater, depth: mark.dent, marks: core.layers.mark, ...rim ? { rim } : {} });
      if (core.layers.shrapnel) composeRimDebris(context);
    }
    if (keepsMarks && mark.scorch && y < 1.2 && core.layers.mark) {
      core.trace?.scorch?.(x, z, mark.scorch);
      addScorch(core.marks, random, x, z, mark.scorch);
    }
    if (def.mushroom && core.layers.fire) composeMushroom(context, def.mushroom);
    if (def.residualFires && core.layers.fire) {
      for (const fire of def.residualFires) {
        addFire(core, random, {
          x: x + (fire.dx ?? 0),
          y: 0,
          z: z + (fire.dz ?? 0),
          r: fire.radius,
          life: fire.life,
          rate: fire.rate,
          smoke: fire.smoke,
          startRadius: fire.startRadius,
          grow: fire.grow,
          color: fire.smokeColor !== void 0 ? hexToLinearRgb(fire.smokeColor) : void 0,
          lasting: false
        }, context.call.handle);
      }
    }
  }
  function emitRequests(context) {
    const { core, def, x, y, z } = context;
    const point = [x, y, z];
    core.emit({
      type: "blast_front",
      explosion: def.id,
      point,
      glassRadius: Math.min(def.injury, 20) * 0.85,
      speed: 340,
      lethal: def.lethal,
      injury: def.injury,
      push: def.push,
      hotParts: def.hotParts === true,
      blinding: def.flash.blinding === true,
      cone: def.cone ? { angle: coneAngle(context), half: def.cone.half, length: def.cone.length } : void 0
    });
    if (def.ignite) core.emit({ type: "ignite", point, radius: def.ignite });
  }
  function composeExplosion(core, def, call3) {
    const cameraDistance = distanceBetween(core.camera.x, core.camera.y, core.camera.z, call3.x, call3.y, call3.z);
    const forced = core.clock.forcedLod;
    const bandScale = forced ?? lodScale(core.bands, cameraDistance, def.visualRadius);
    const capScale = core.areaCap ? core.areaCap.register(core.clock.time, call3.x, call3.z) : 1;
    const scale = forced ?? bandScale * capScale;
    core.clock.lod = scale;
    core.clock.lastBlast = core.clock.time;
    core.spawned.puffs = core.spawned.sparks = core.spawned.chunks = core.spawned.lights = 0;
    const context = {
      core,
      def,
      call: call3,
      random: call3.random,
      x: call3.x,
      y: call3.y,
      z: call3.z,
      size: def.visualRadius,
      scale,
      direction: call3.direction,
      smokeColor: hexToLinearRgb(def.smoke.color),
      cameraDistance,
      ground: groundDebrisUnder(core, call3.x, call3.y, call3.z)
    };
    composeFlash(context);
    core.screen.shake = Math.max(core.screen.shake, (def.shake || 1) / (1 + cameraDistance * 0.12));
    composeFireballs(context);
    composeSmoke(context);
    composeShock(context);
    composeDust(context);
    composeShrapnel(context);
    composeDebris(context);
    composeAfterEffects(context);
    emitRequests(context);
    return scale;
  }
  var DECAY = { shake: 5, white: 7, red: 2.2, side: 3, chroma: 3, desat: 0.7, gasSeconds: 5, beat: 6 };
  var INITIAL_FLASH_DECAY = 6;
  function createScreenState() {
    return { shake: 0, flash: 0, flashDecay: INITIAL_FLASH_DECAY, white: 0, red: 0, directionLeft: 0, directionRight: 0, chroma: 0, desat: 0, gas: 0, beat: 0 };
  }
  function resetScreenState(state) {
    Object.assign(state, createScreenState());
  }
  function updateScreen(state, dt) {
    state.flash *= Math.exp(-state.flashDecay * dt);
    state.shake *= Math.exp(-DECAY.shake * dt);
    state.white *= Math.exp(-DECAY.white * dt);
    state.red *= Math.exp(-DECAY.red * dt);
    state.directionLeft *= Math.exp(-DECAY.side * dt);
    state.directionRight *= Math.exp(-DECAY.side * dt);
    state.chroma *= Math.exp(-DECAY.chroma * dt);
    state.desat *= Math.exp(-DECAY.desat * dt);
    state.gas = Math.max(0, state.gas - dt / DECAY.gasSeconds);
    state.beat *= Math.exp(-DECAY.beat * dt);
  }
  var PAD_OF_SIZE2 = 0.35;
  var STEP = { x0: 0.5, y0: 0.5, z0: 0.5, x1: 0.5, y1: 0.5, z1: 0.5, pad: 0.5, inner: 0.5, bodies: true };
  var GROUND_RESAMPLE = 0.1;
  var VELOCITY = { vx: 0.5, vy: 0.5, vz: 0.5 };
  var SPRITE_REACH = 1;
  var NO_CUT = -1e9;
  var SpriteCutView = class {
    constructor() {
      __publicField(this, "x", 0.5);
      __publicField(this, "y", 0.5);
      __publicField(this, "z", 0.5);
      __publicField(this, "vx", 0.5);
      __publicField(this, "vy", 0.5);
      __publicField(this, "vz", 0.5);
      __publicField(this, "t", 0.5);
      __publicField(this, "size", 0.5);
      __publicField(this, "bodies", true);
      __publicField(this, "reachOfSize", SPRITE_REACH);
      __publicField(this, "cuts", [createCut(), createCut(), createCut()]);
    }
  };
  var VIEW = new SpriteCutView();
  var clamp4 = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  var lerp4 = (a, b, t) => a + (b - a) * t;
  function rgb(hex) {
    return [(hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255];
  }
  function spriteRandom(seed) {
    let a = seed >>> 0;
    return () => {
      a = a + 1831565813 >>> 0;
      let t = a;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var SpriteKindPool = class {
    constructor(capacity, defs, owners, sources = { ids: /* @__PURE__ */ new Map(), next: 0 }) {
      __publicField(this, "capacity", capacity);
      __publicField(this, "defs", defs);
      __publicField(this, "owners", owners);
      __publicField(this, "sources", sources);
      __publicField(this, "live", 0);
      __publicField(this, "drawCount", 0);
      __publicField(this, "position");
      __publicField(this, "color");
      __publicField(this, "alpha");
      __publicField(this, "size");
      __publicField(this, "cutA");
      __publicField(this, "cutB");
      __publicField(this, "cutC");
      __publicField(this, "next", 0);
      __publicField(this, "high", 0);
      __publicField(this, "velocity");
      __publicField(this, "age");
      __publicField(this, "life");
      __publicField(this, "size0");
      __publicField(this, "bodies");
      __publicField(this, "alive");
      __publicField(this, "kind");
      __publicField(this, "seed");
      __publicField(this, "alphaMul");
      __publicField(this, "tag");
      __publicField(this, "owner");
      __publicField(this, "source");
      __publicField(this, "colorHex");
      __publicField(this, "rgbStart");
      __publicField(this, "rgbEnd");
      __publicField(this, "bounced");
      __publicField(this, "floor");
      __publicField(this, "riseMul");
      __publicField(this, "ground");
      const n = Math.max(1, capacity);
      this.position = new Float32Array(n * 3);
      this.color = new Float32Array(n * 3);
      this.alpha = new Float32Array(n);
      this.size = new Float32Array(n);
      this.cutA = new Float32Array(n * 4);
      this.cutB = new Float32Array(n * 4);
      this.cutC = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) this.uncut(i);
      this.velocity = new Float32Array(n * 3);
      this.age = new Float32Array(n);
      this.life = new Float32Array(n);
      this.size0 = new Float32Array(n);
      this.bodies = new Uint8Array(n);
      this.alive = new Uint8Array(n);
      this.kind = new Uint8Array(n);
      this.seed = new Float32Array(n);
      this.alphaMul = new Float32Array(n);
      this.tag = new Int32Array(n);
      this.owner = new Int32Array(n);
      this.source = new Int32Array(n);
      this.colorHex = new Int32Array(n);
      this.rgbStart = new Float32Array(n * 3);
      this.rgbEnd = new Float32Array(n * 3);
      this.bounced = new Uint8Array(n);
      this.floor = new Float32Array(n);
      this.riseMul = new Float32Array(n);
      this.ground = new Float32Array(n * 3);
    }
    spawn(kind, p, v, random, options) {
      if (this.capacity <= 0) return;
      const def = this.defs[kind];
      const i = this.next;
      this.next = (this.next + 1) % this.capacity;
      if (this.alive[i]) this.live--;
      this.alive[i] = 1;
      this.live++;
      if (i + 1 > this.high) this.high = i + 1;
      this.kind[i] = kind;
      this.position.set(p, i * 3);
      this.velocity.set(v, i * 3);
      this.age[i] = 0;
      this.life[i] = lerp4(def.life[0], def.life[1], random()) * (options?.life ?? 1);
      this.size0[i] = lerp4(def.size[0], def.size[1], random()) * (options?.size ?? 1);
      this.bodies[i] = meetsBodies(this.life[i], this.size0[i] * Math.max(1, def.grow)) ? 1 : 0;
      this.seed[i] = random();
      this.alphaMul[i] = options?.alpha ?? 1;
      this.tag[i] = options?.tag ?? 0;
      this.owner[i] = options?.owner === void 0 ? -1 : this.ownerIndex(options.owner);
      this.source[i] = options?.source === void 0 ? -1 : this.sourceIndex(options.source);
      this.colorHex[i] = options?.color ?? -1;
      this.rgbStart.set(rgb(options?.color ?? def.c0), i * 3);
      this.rgbEnd.set(rgb(options?.color ?? def.c1), i * 3);
      this.bounced[i] = 0;
      this.floor[i] = options?.floor ?? Number.NaN;
      this.riseMul[i] = options?.rise ?? 1;
      this.ground[i * 3] = Number.NaN;
      this.size[i] = this.size0[i];
      this.alpha[i] = 0;
      this.uncut(i);
    }
    /** Sprite `i` cut at no wall. */
    uncut(i) {
      this.cutA.fill(0, i * 4, i * 4 + 3);
      this.cutA[i * 4 + 3] = NO_CUT;
      this.cutB.fill(0, i * 4, i * 4 + 3);
      this.cutB[i * 4 + 3] = NO_CUT;
      this.cutC.fill(0, i * 4, i * 4 + 3);
      this.cutC[i * 4 + 3] = NO_CUT;
    }
    /**
     * Looks for the walls carried sprite `i` reaches (as a puff's ball does: `lookForWalls`), `met` the face its step was just stopped at, and keeps them in `cuts`.
     * The sprite's faces go into the reused `VIEW` and come back out: no object a sprite.
     */
    cutAtWalls(i, confiner, met) {
      const o = i * 4;
      const i3 = i * 3;
      VIEW.x = this.position[i3];
      VIEW.y = this.position[i3 + 1];
      VIEW.z = this.position[i3 + 2];
      VIEW.vx = this.velocity[i3];
      VIEW.vy = this.velocity[i3 + 1];
      VIEW.vz = this.velocity[i3 + 2];
      VIEW.t = this.age[i];
      VIEW.size = this.size[i];
      VIEW.bodies = this.bodies[i] === 1;
      for (let k = 0; k < PUFF_CUTS; k++) {
        const cut = VIEW.cuts[k];
        const faces = k === 0 ? this.cutA : k === 1 ? this.cutB : this.cutC;
        cut.on = faces[o + 3] !== NO_CUT;
        cut.nx = faces[o];
        cut.ny = faces[o + 1];
        cut.nz = faces[o + 2];
        cut.d = faces[o + 3];
      }
      if (met) cutFrom(VIEW, met);
      lookForWalls(confiner, VIEW);
      for (let k = 0; k < PUFF_CUTS; k++) {
        const cut = VIEW.cuts[k];
        const faces = k === 0 ? this.cutA : k === 1 ? this.cutB : this.cutC;
        faces[o] = cut.on ? cut.nx : 0;
        faces[o + 1] = cut.on ? cut.ny : 0;
        faces[o + 2] = cut.on ? cut.nz : 0;
        faces[o + 3] = cut.on ? cut.d : NO_CUT;
      }
    }
    ownerIndex(name) {
      let index = this.owners.indexOf(name);
      if (index < 0) index = this.owners.push(name) - 1;
      return index;
    }
    sourceIndex(name) {
      let index = this.sources.ids.get(name);
      if (index === void 0) {
        index = this.sources.next++;
        this.sources.ids.set(name, index);
      }
      return index;
    }
    /** Kills the live sprites made for `source`; returns how many went. */
    clearSource(source) {
      const index = this.sources.ids.get(source);
      if (index === void 0) return 0;
      let killed = 0;
      for (let i = 0; i < this.high; i++) {
        if (!this.alive[i] || this.source[i] !== index) continue;
        this.kill(i);
        killed++;
      }
      return killed;
    }
    kill(i) {
      if (!this.alive[i]) return;
      this.alive[i] = 0;
      this.live--;
      this.alpha[i] = 0;
      this.size[i] = 0;
    }
    clear() {
      this.alive.fill(0);
      this.alpha.fill(0);
      this.size.fill(0);
      this.live = 0;
      this.high = 0;
      this.next = 0;
      this.drawCount = 0;
    }
    /** Shoves the live sprites within `radius` of a point away from it (a blast). */
    push(cx, cy, cz, radius, speed) {
      for (let i = 0; i < this.high; i++) {
        if (!this.alive[i]) continue;
        const dx = this.position[i * 3] - cx;
        const dy = this.position[i * 3 + 1] - cy;
        const dz = this.position[i * 3 + 2] - cz;
        const d = Math.hypot(dx, dy, dz);
        if (d > radius || d < 1e-4) continue;
        const f = (1 - d / radius) * speed;
        this.velocity[i * 3] += dx / d * f;
        this.velocity[i * 3 + 1] += dy / d * f;
        this.velocity[i * 3 + 2] += dz / d * f;
      }
    }
    update(dt, host) {
      let top = 0;
      for (let i = 0; i < this.high; i++) {
        if (!this.alive[i]) continue;
        const def = this.defs[this.kind[i]];
        const age = this.age[i] + dt;
        this.age[i] = age;
        const life = this.life[i];
        if (age >= life) {
          this.kill(i);
          continue;
        }
        const t = age / life;
        const i3 = i * 3;
        let vx2 = this.velocity[i3];
        let vy2 = this.velocity[i3 + 1];
        let vz2 = this.velocity[i3 + 2];
        vy2 += (def.rise * this.riseMul[i] - def.gravity * host.gravity) * dt;
        if (def.flutter) {
          const phase = age * 7 + this.seed[i] * 40;
          vx2 += Math.sin(phase) * def.flutter * dt;
          vz2 += Math.cos(phase * 1.3) * def.flutter * dt;
        }
        if (def.drag > 0) {
          const k = Math.exp(-def.drag * dt);
          vx2 *= k;
          vy2 *= k;
          vz2 *= k;
        }
        let x = this.position[i3] + vx2 * dt;
        let y = this.position[i3 + 1] + vy2 * dt;
        let z = this.position[i3 + 2] + vz2 * dt;
        const confiner = host.confiner;
        const confining = def.carried && confiner !== void 0 && !confiner.empty;
        let met = false;
        if (confining) {
          STEP.x0 = this.position[i3];
          STEP.y0 = this.position[i3 + 1];
          STEP.z0 = this.position[i3 + 2];
          STEP.x1 = x;
          STEP.y1 = y;
          STEP.z1 = z;
          STEP.pad = this.size0[i] * (1 + (def.grow - 1) * t) * PAD_OF_SIZE2;
          STEP.inner = STEP.pad * (0.5 / PAD_OF_SIZE2);
          STEP.bodies = this.bodies[i] === 1;
          if (confiner.confineMove(STEP, dt)) {
            met = true;
            const out = confiner.out;
            x = out.x;
            y = out.y;
            z = out.z;
            VELOCITY.vx = vx2;
            VELOCITY.vy = vy2;
            VELOCITY.vz = vz2;
            slideInto(out, VELOCITY);
            vx2 = VELOCITY.vx;
            vy2 = VELOCITY.vy;
            vz2 = VELOCITY.vz;
          }
        }
        if (def.ground !== "none") {
          const own = this.floor[i];
          const ground = this.ground;
          if (Number.isNaN(own) && !(Math.abs(x - ground[i3]) < GROUND_RESAMPLE && Math.abs(z - ground[i3 + 1]) < GROUND_RESAMPLE)) {
            ground[i3] = x;
            ground[i3 + 1] = z;
            ground[i3 + 2] = host.groundAt(x, z);
          }
          const gy = Number.isNaN(own) ? ground[i3 + 2] + 5e-3 : own;
          if (y < gy) {
            if (def.ground === "land") {
              const tag = this.tag[i];
              const owner = this.owner[i];
              if (tag !== 0 && owner >= 0) host.land(this.owners[owner], x, gy, z, this.colorHex[i] >= 0 ? this.colorHex[i] : def.c0, tag);
              this.kill(i);
              continue;
            }
            y = gy;
            if (def.ground === "bounce" && !this.bounced[i]) {
              this.bounced[i] = 1;
              vy2 = Math.abs(vy2) * 0.35;
              vx2 *= 0.6;
              vz2 *= 0.6;
            } else {
              vx2 = vy2 = vz2 = 0;
            }
          }
        }
        this.velocity[i3] = vx2;
        this.velocity[i3 + 1] = vy2;
        this.velocity[i3 + 2] = vz2;
        this.position[i3] = x;
        this.position[i3 + 1] = y;
        this.position[i3 + 2] = z;
        this.size[i] = this.size0[i] * lerp4(1, def.grow, t);
        if (confining) this.cutAtWalls(i, confiner, met ? confiner.out : null);
        else if (def.carried && (this.cutA[i * 4 + 3] !== NO_CUT || this.cutB[i * 4 + 3] !== NO_CUT || this.cutC[i * 4 + 3] !== NO_CUT)) this.uncut(i);
        this.color[i3] = lerp4(this.rgbStart[i3], this.rgbEnd[i3], t);
        this.color[i3 + 1] = lerp4(this.rgbStart[i3 + 1], this.rgbEnd[i3 + 1], t);
        this.color[i3 + 2] = lerp4(this.rgbStart[i3 + 2], this.rgbEnd[i3 + 2], t);
        let envelope = t < def.fadeIn ? t / def.fadeIn : 1 - (t - def.fadeIn) / (1 - def.fadeIn);
        if (def.flicker) envelope *= 1 - def.flicker * (0.5 + 0.5 * Math.sin(age * 38 + this.seed[i] * 50));
        this.alpha[i] = clamp4(envelope, 0, 1) * def.alpha * this.alphaMul[i];
        top = i + 1;
      }
      this.high = top;
      this.drawCount = top;
    }
  };
  var sprite_kinds_default = {
    fire: {
      id: "fire",
      additive: true,
      life: [
        0.45,
        0.9
      ],
      size: [
        0.1,
        0.2
      ],
      grow: 0.3,
      gravity: 0,
      rise: 2.4,
      drag: 1.2,
      c0: 16760896,
      c1: 12591104,
      alpha: 0.9,
      fadeIn: 0.12,
      cone: 0.7,
      ground: "none",
      flicker: 0.35,
      carried: true
    },
    smoke: {
      id: "smoke",
      additive: false,
      life: [
        1.8,
        3.2
      ],
      size: [
        0.14,
        0.24
      ],
      grow: 3.2,
      gravity: 0,
      rise: 0.7,
      drag: 0.8,
      c0: 6710886,
      c1: 10132122,
      alpha: 0.35,
      fadeIn: 0.15,
      cone: 0.6,
      ground: "none",
      carried: true
    },
    sparks: {
      id: "sparks",
      additive: true,
      life: [
        0.25,
        0.6
      ],
      size: [
        0.018,
        0.03
      ],
      grow: 0.5,
      gravity: 1,
      rise: 0,
      drag: 0.3,
      c0: 16773792,
      c1: 16738832,
      alpha: 1,
      fadeIn: 0.02,
      cone: 0.55,
      ground: "bounce"
    },
    dust: {
      id: "dust",
      additive: false,
      life: [
        2,
        5
      ],
      size: [
        0.08,
        0.14
      ],
      grow: 2.5,
      gravity: 0.05,
      rise: 0,
      drag: 2.5,
      c0: 9274745,
      c1: 9274745,
      alpha: 0.4,
      fadeIn: 0.1,
      cone: 0.4,
      ground: "none",
      carried: true
    },
    shards: {
      id: "shards",
      additive: true,
      life: [
        0.8,
        1.4
      ],
      size: [
        0.02,
        0.035
      ],
      grow: 0.8,
      gravity: 1,
      rise: 0,
      drag: 0.2,
      c0: 14677247,
      c1: 10473727,
      alpha: 0.9,
      fadeIn: 0.03,
      cone: 0.5,
      ground: "bounce",
      flicker: 0.5
    },
    splinters: {
      id: "splinters",
      additive: false,
      life: [
        0.8,
        1.5
      ],
      size: [
        0.02,
        0.035
      ],
      grow: 1,
      gravity: 1,
      rise: 0,
      drag: 0.3,
      c0: 10516042,
      c1: 8017200,
      alpha: 1,
      fadeIn: 0.02,
      cone: 0.5,
      ground: "bounce"
    },
    chips: {
      id: "chips",
      additive: false,
      life: [
        2,
        4
      ],
      size: [
        0.025,
        0.04
      ],
      grow: 1,
      gravity: 1,
      rise: 0,
      drag: 0.3,
      c0: 9077624,
      c1: 7235679,
      alpha: 1,
      fadeIn: 0.02,
      cone: 0.5,
      ground: "bounce"
    },
    fibers: {
      id: "fibers",
      additive: false,
      life: [
        1.5,
        2.5
      ],
      size: [
        0.02,
        0.03
      ],
      grow: 1,
      gravity: 0.15,
      rise: 0,
      drag: 2,
      c0: 12101768,
      c1: 12101768,
      alpha: 0.9,
      fadeIn: 0.05,
      cone: 0.4,
      ground: "stop",
      flutter: 2.5
    },
    leaves: {
      id: "leaves",
      additive: false,
      life: [
        1.5,
        2.8
      ],
      size: [
        0.03,
        0.05
      ],
      grow: 1,
      gravity: 0.15,
      rise: 0,
      drag: 2,
      c0: 6003260,
      c1: 4882224,
      alpha: 0.95,
      fadeIn: 0.05,
      cone: 0.4,
      ground: "stop",
      flutter: 2.8
    },
    drips: {
      id: "drips",
      additive: false,
      life: [
        2,
        3
      ],
      size: [
        0.025,
        0.035
      ],
      grow: 1,
      gravity: 1,
      rise: 0,
      drag: 0,
      c0: 6974058,
      c1: 6974058,
      alpha: 1,
      fadeIn: 0.01,
      cone: 0.2,
      ground: "land"
    },
    ash: {
      id: "ash",
      additive: false,
      life: [
        2,
        4
      ],
      size: [
        0.02,
        0.04
      ],
      grow: 1.2,
      gravity: 0.08,
      rise: 0,
      drag: 1.5,
      c0: 2762275,
      c1: 1710102,
      alpha: 0.8,
      fadeIn: 0.1,
      cone: 0.5,
      ground: "stop",
      flutter: 0.6,
      carried: true
    },
    steam: {
      id: "steam",
      additive: false,
      life: [
        1,
        2
      ],
      size: [
        0.12,
        0.2
      ],
      grow: 3,
      gravity: 0,
      rise: 0.9,
      drag: 1,
      c0: 16777215,
      c1: 14739694,
      alpha: 0.35,
      fadeIn: 0.15,
      cone: 0.6,
      ground: "none",
      carried: true
    },
    flash: {
      id: "flash",
      additive: true,
      life: [
        0.12,
        0.2
      ],
      size: [
        1.2,
        1.8
      ],
      grow: 1.6,
      gravity: 0,
      rise: 0,
      drag: 0,
      c0: 16774080,
      c1: 16748592,
      alpha: 1,
      fadeIn: 0.1,
      cone: 0,
      ground: "none"
    },
    foam: {
      id: "foam",
      additive: false,
      life: [
        1,
        1.8
      ],
      size: [
        0.06,
        0.1
      ],
      grow: 1.5,
      gravity: 0.6,
      rise: 0,
      drag: 1.5,
      c0: 16054527,
      c1: 14542576,
      alpha: 0.8,
      fadeIn: 0.05,
      cone: 0.5,
      ground: "stop"
    }
  };
  var SPRITE_KINDS = sprite_kinds_default;
  var SpriteKindSystem = class {
    constructor(options) {
      __publicField(this, "options", options);
      __publicField(this, "additive");
      __publicField(this, "normal");
      __publicField(this, "random");
      __publicField(this, "ids");
      __publicField(this, "defs");
      __publicField(this, "index", /* @__PURE__ */ new Map());
      __publicField(this, "owners", []);
      __publicField(this, "sources", { ids: /* @__PURE__ */ new Map(), next: 0 });
      __publicField(this, "listeners", /* @__PURE__ */ new Map());
      const kinds = options.kinds ?? SPRITE_KINDS;
      this.ids = Object.keys(kinds);
      this.defs = this.ids.map((id) => kinds[id]);
      this.ids.forEach((id, at3) => this.index.set(id, at3));
      const additiveCapacity = Math.floor(options.capacity * 0.4);
      this.additive = new SpriteKindPool(additiveCapacity, this.defs, this.owners, this.sources);
      this.normal = new SpriteKindPool(options.capacity - additiveCapacity, this.defs, this.owners, this.sources);
      this.random = spriteRandom(options.seed);
    }
    get capacity() {
      return this.additive.capacity + this.normal.capacity;
    }
    get live() {
      return this.additive.live + this.normal.live;
    }
    /** Hears the landing of the drips of `owner` (the ones spawned with `{ owner, tag }`). Returns the function that stops listening. */
    onLand(owner, listener) {
      this.listeners.set(owner, listener);
      return () => {
        if (this.listeners.get(owner) === listener) this.listeners.delete(owner);
      };
    }
    kindOf(kind) {
      const index = this.index.get(kind);
      if (index === void 0) throw new Error(`unknown sprite kind ${kind}`);
      return { index, def: this.defs[index] };
    }
    /** One sprite with an explicit velocity. */
    spawn(kind, point, velocity, options) {
      const { index, def } = this.kindOf(kind);
      (def.additive ? this.additive : this.normal).spawn(index, point, velocity, this.random, options);
    }
    /** `count` sprites leaving `point` around `normal` at about `speed` m/s. */
    burst(kind, point, normal, count, speed = 1, options) {
      const { def } = this.kindOf(kind);
      const n = Math.max(0, Math.round(count * this.options.density));
      const rnd2 = this.random;
      const length = Math.hypot(normal[0], normal[1], normal[2]) || 1;
      const nx = normal[0] / length;
      const ny = normal[1] / length;
      const nz = normal[2] / length;
      for (let k = 0; k < n; k++) {
        const u = rnd2() * 2 - 1;
        const phase = rnd2() * Math.PI * 2;
        const s = Math.sqrt(1 - u * u);
        const rx = s * Math.cos(phase);
        const ry = u;
        const rz = s * Math.sin(phase);
        let dx = nx * def.cone + rx * (1 - def.cone);
        let dy = ny * def.cone + ry * (1 - def.cone);
        let dz = nz * def.cone + rz * (1 - def.cone);
        dx += rx * 0.35;
        dy += ry * 0.35;
        dz += rz * 0.35;
        const l = Math.hypot(dx, dy, dz) || 1;
        const sp = speed * (0.35 + 0.65 * rnd2());
        const jitter = 0.01 + (def.size[1] > 0.5 ? 0.15 : 0.02);
        this.spawn(
          def.id,
          [point[0] + (rnd2() - 0.5) * jitter, point[1] + (rnd2() - 0.5) * jitter, point[2] + (rnd2() - 0.5) * jitter],
          [dx / l * sp, dy / l * sp, dz / l * sp],
          options
        );
      }
    }
    /** Blast wave: shoves the live sprites away from a point. */
    push(point, radius, speed) {
      this.additive.push(point[0], point[1], point[2], radius, speed);
      this.normal.push(point[0], point[1], point[2], radius, speed);
    }
    update(dt) {
      const host = {
        groundAt: this.options.groundAt,
        gravity: this.options.gravity,
        land: (owner, x, y, z, color, tag) => this.listeners.get(owner)?.(x, y, z, color, tag),
        ...this.options.confiner ? { confiner: this.options.confiner } : {}
      };
      if (this.additive.live > 0 || this.additive.drawCount > 0) this.additive.update(dt, host);
      if (this.normal.live > 0 || this.normal.drawCount > 0) this.normal.update(dt, host);
    }
    /** Kills the live sprites made for `source` (`SpriteSpawnOptions.source`); returns how many went. */
    clearSource(source) {
      const killed = this.additive.clearSource(source) + this.normal.clearSource(source);
      this.sources.ids.delete(source);
      return killed;
    }
    clear() {
      this.additive.clear();
      this.normal.clear();
      this.sources.ids.clear();
    }
  };
  var TWO_PI_ROUNDED = 6.2832;
  var WIDE_CONE = 3.1;
  var UP13 = [0, 1, 0];
  function drawRange(random, range2) {
    if (Array.isArray(range2)) return random.between(range2[0], range2[1]);
    return range2 || 0;
  }
  function randomUnit(random, out) {
    const up = random.next() * 2 - 1;
    const angle = random.next() * TWO_PI_ROUNDED;
    const ring2 = Math.sqrt(1 - up * up);
    out.x = ring2 * Math.cos(angle);
    out.y = up;
    out.z = ring2 * Math.sin(angle);
    return out;
  }
  var tangentA = { x: 0, y: 0, z: 0 };
  var tangentB = { x: 0, y: 0, z: 0 };
  var axis = { x: 0, y: 0, z: 0 };
  function cross(out, a, b) {
    const x = a.y * b.z - a.z * b.y;
    const y = a.z * b.x - a.x * b.z;
    const z = a.x * b.y - a.y * b.x;
    out.x = x;
    out.y = y;
    out.z = z;
    return out;
  }
  function coneDirection(random, direction, cone, out) {
    if (cone >= WIDE_CONE) return randomUnit(random, out);
    const [dx, dy, dz] = direction ?? UP13;
    const cosTilt = 1 - random.next() * (1 - Math.cos(cone));
    const sinTilt = Math.sqrt(1 - cosTilt * cosTilt);
    const phase = random.next() * TWO_PI_ROUNDED;
    axis.x = dx;
    axis.y = dy;
    axis.z = dz;
    tangentA.x = 1;
    tangentA.y = 0;
    tangentA.z = 0;
    if (Math.abs(dx) > 0.9) {
      tangentA.x = 0;
      tangentA.y = 1;
    }
    normalize(cross(tangentB, axis, tangentA));
    normalize(cross(tangentA, tangentB, axis));
    out.x = dx * cosTilt;
    out.y = dy * cosTilt;
    out.z = dz * cosTilt;
    addScaled(out, tangentA, sinTilt * Math.cos(phase));
    addScaled(out, tangentB, sinTilt * Math.sin(phase));
    return out;
  }
  var CELL = 0.12;
  var OBSTACLE_BOUNCE = 0.3;
  var radiusOf = (piece) => Math.max(piece.sx, piece.sz) * 0.5;
  var thicknessOf = (piece) => piece.halfHeight * 2;
  var cellKey = (i, k) => (i + 4096) * 8192 + (k + 4096);
  var RestingGrid = class {
    constructor() {
      __publicField(this, "cells", /* @__PURE__ */ new Map());
    }
    clear() {
      for (const list of this.cells.values()) list.length = 0;
    }
    rebuild(pieces) {
      this.clear();
      for (const piece of pieces) {
        if (!piece.on || !piece.rest) continue;
        const key = cellKey(Math.floor(piece.x / CELL), Math.floor(piece.z / CELL));
        const list = this.cells.get(key);
        if (list) list.push(piece);
        else this.cells.set(key, [piece]);
      }
    }
    /** The height a piece at `piece`'s place lands at on the pieces under it (the top of the highest one it overlaps), or `-Infinity` over none. */
    supportUnder(piece) {
      const i = Math.floor(piece.x / CELL);
      const k = Math.floor(piece.z / CELL);
      const reach = radiusOf(piece);
      let top = -Infinity;
      for (let di = -1; di <= 1; di++) {
        for (let dk = -1; dk <= 1; dk++) {
          for (const other of this.cells.get(cellKey(i + di, k + dk)) ?? []) {
            if (other === piece) continue;
            if (Math.hypot(other.x - piece.x, other.z - piece.z) > reach + radiusOf(other)) continue;
            const otherTop = other.y + thicknessOf(other) * 0.5;
            if (otherTop <= piece.y + thicknessOf(piece) * 0.5) top = Math.max(top, otherTop + thicknessOf(piece) * 0.5);
          }
        }
      }
      return top;
    }
  };
  function pushOutOfObstacles(piece, obstacles) {
    let moved = false;
    for (const body of obstacles) {
      if (piece.y < body.bottom || piece.y > body.top) continue;
      const dx = piece.x - body.x;
      const dz = piece.z - body.z;
      const distance = Math.hypot(dx, dz);
      const reach = body.radius + radiusOf(piece);
      if (distance >= reach) continue;
      const nx = distance > 1e-6 ? dx / distance : 1;
      const nz = distance > 1e-6 ? dz / distance : 0;
      piece.x = body.x + nx * reach;
      piece.z = body.z + nz * reach;
      const into = piece.vx * nx + piece.vz * nz;
      if (into < 0) {
        piece.vx -= (1 + OBSTACLE_BOUNCE) * into * nx;
        piece.vz -= (1 + OBSTACLE_BOUNCE) * into * nz;
      }
      moved = true;
    }
    return moved;
  }
  var CAPACITY = 500;
  var GRAVITY2 = 9.8;
  var FADE_SECONDS = 0.5;
  var DEFAULT_SIZE = [0.05, 0.05, 0.05];
  var DEFAULT_TIP_SPEED = 0.52;
  var LAB_SPIN2 = 12;
  var LAB_QUARTER_TURN = 1.5708;
  var DEFAULT_COLOR3 = 8947848;
  var DEFAULT_LIFE = 8;
  var DEFAULT_BOUNCE = 0.3;
  var FULL_TURN_DRAWN3 = 6;
  var RIGID_MIN_SIDE = 0.3;
  var RIGID_CAP = 12;
  var POSE = new Float64Array(7);
  var ROTATION = [0, 0, 0, 1];
  function createPiece() {
    return { on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, sx: 0, sy: 0, sz: 0, halfHeight: 0, rx: 0, ry: 0, rz: 0, ax: 0, ay: 0, az: 0, life: 0, bounce: 0, rest: false, color: DEFAULT_COLOR3, body: null };
  }
  var DebrisPool = class {
    constructor(context) {
      __publicField(this, "context", context);
      __publicField(this, "pieces", Array.from({ length: CAPACITY }, createPiece));
      __publicField(this, "count", 0);
      __publicField(this, "rigidLive", 0);
      __publicField(this, "rigidOverflow", 0);
      __publicField(this, "next", 0);
      __publicField(this, "direction", { x: 0, y: 0, z: 0 });
      __publicField(this, "resting", new RestingGrid());
    }
    spawn(options) {
      const random = this.context.random;
      const piece = this.pieces[this.next++ % CAPACITY];
      if (piece.body) this.release(piece);
      coneDirection(random, options.dir, options.cone ?? 3.2, this.direction);
      const speed = drawRange(random, options.sp);
      const size = options.size ?? DEFAULT_SIZE;
      const scale = options.k ? drawRange(random, options.k) : 1;
      const box = options.box;
      piece.on = true;
      piece.x = options.p[0] + (box ? random.between(-box[0], box[0]) : 0);
      piece.y = options.p[1] + (box ? random.between(-box[1], box[1]) : 0);
      piece.z = options.p[2] + (box ? random.between(-box[2], box[2]) : 0);
      piece.vx = this.direction.x * speed + (options.v ? options.v[0] : 0);
      piece.vy = this.direction.y * speed + (options.v ? options.v[1] : 0);
      piece.vz = this.direction.z * speed + (options.v ? options.v[2] : 0);
      piece.sx = size[0] * scale;
      piece.sy = size[1] * scale;
      piece.sz = size[2] * scale;
      piece.halfHeight = Math.min(piece.sx, piece.sy, piece.sz) * 0.5;
      const spin = options.spin || (this.isLab() ? LAB_SPIN2 : spinForTipSpeed(DEFAULT_TIP_SPEED, [piece.sx, piece.sy, piece.sz]));
      piece.rx = random.between(0, FULL_TURN_DRAWN3);
      piece.ry = random.between(0, FULL_TURN_DRAWN3);
      piece.rz = random.between(0, FULL_TURN_DRAWN3);
      piece.ax = random.between(-1, 1) * spin;
      piece.ay = random.between(-1, 1) * spin;
      piece.az = random.between(-1, 1) * spin;
      piece.life = options.life || DEFAULT_LIFE;
      piece.bounce = options.bounce ?? DEFAULT_BOUNCE;
      piece.rest = false;
      piece.color = options.c ?? DEFAULT_COLOR3;
      const port = this.context.rigidDebris;
      if (port && this.wantsBody(piece, options)) this.launchBody(port, piece, options);
    }
    clear() {
      for (const piece of this.pieces) {
        if (piece.body) this.release(piece);
        piece.on = false;
      }
      this.count = 0;
    }
    update(dt) {
      this.count = 0;
      const contacts = this.context.debrisContacts;
      const obstacles = contacts?.obstacles() ?? [];
      let moving = false;
      for (const piece of this.pieces) {
        if (!piece.on) continue;
        piece.life -= dt;
        if (piece.life <= 0) {
          piece.on = false;
          if (piece.body) this.release(piece);
        } else if (!piece.rest) moving = true;
      }
      if (moving && contacts) this.resting.rebuild(this.pieces);
      else this.resting.clear();
      for (const piece of this.pieces) {
        if (!piece.on) continue;
        this.count++;
        if (piece.body) {
          this.follow(piece, piece.body);
          continue;
        }
        if (obstacles.length > 0 && pushOutOfObstacles(piece, obstacles)) piece.rest = false;
        if (!piece.rest) this.move(piece, dt);
      }
    }
    /** Scale at the end of its life, 1 until the last half second (the renderer's `sh`). */
    static fade(piece) {
      return Math.min(1, piece.life / FADE_SECONDS);
    }
    /** A piece the recipe weighs or names a material for, or a long one: what a body should move. */
    wantsBody(piece, options) {
      return options.mass !== void 0 || options.material !== void 0 || Math.max(piece.sx, piece.sy, piece.sz) >= RIGID_MIN_SIDE;
    }
    launchBody(port, piece, options) {
      if (this.rigidLive >= RIGID_CAP) {
        this.rigidOverflow++;
        return;
      }
      quaternionOf(piece, ROTATION, 0);
      piece.body = port.add({
        half: [piece.sx / 2, piece.sy / 2, piece.sz / 2],
        mass: options.mass,
        material: options.material,
        restitution: piece.bounce,
        position: [piece.x, piece.y, piece.z],
        rotation: [ROTATION[0], ROTATION[1], ROTATION[2], ROTATION[3]],
        velocity: [piece.vx, piece.vy, piece.vz],
        spin: [piece.ax, piece.ay, piece.az]
      });
      this.rigidLive++;
    }
    /** Copies the pose of the host's body onto the piece: where it is, how it is turned, whether it sleeps. */
    follow(piece, body) {
      const port = this.context.rigidDebris;
      if (!port) return;
      port.readPose(body, POSE, 0);
      piece.x = POSE[0];
      piece.y = POSE[1];
      piece.z = POSE[2];
      setTurnFromQuaternion(piece, POSE[3], POSE[4], POSE[5], POSE[6]);
      piece.halfHeight = halfHeightOf(piece);
      piece.rest = port.asleep(body);
    }
    release(piece) {
      const body = piece.body;
      piece.body = null;
      if (!body) return;
      this.context.rigidDebris?.remove(body);
      this.rigidLive--;
    }
    isLab() {
      return this.context.debrisRest === "labQuarterTurn";
    }
    /** Where its centre sits on the ground, or on the top of the pieces already lying under it (a pile), for the pose it has. */
    supportHeight(piece) {
      return Math.max(this.context.groundAt(piece.x, piece.z) + piece.halfHeight, this.resting.supportUnder(piece));
    }
    move(piece, dt) {
      piece.vy -= GRAVITY2 * dt;
      piece.x += piece.vx * dt;
      piece.y += piece.vy * dt;
      piece.z += piece.vz * dt;
      piece.rx += piece.ax * dt;
      piece.ry += piece.ay * dt;
      piece.rz += piece.az * dt;
      if (!this.isLab()) piece.halfHeight = halfHeightOf(piece);
      const groundHeight = this.supportHeight(piece);
      if (piece.y >= groundHeight) return;
      piece.y = groundHeight;
      piece.vy *= -piece.bounce;
      piece.vx *= 0.55;
      piece.vz *= 0.55;
      piece.ax *= 0.5;
      piece.ay *= 0.5;
      piece.az *= 0.5;
      if (Math.abs(piece.vy) < 0.5 && Math.hypot(piece.vx, piece.vz) < 0.3) {
        piece.rest = true;
        if (this.isLab()) {
          snapToQuarterTurn(piece, LAB_QUARTER_TURN);
          return;
        }
        piece.halfHeight = layOnFace(piece);
        piece.y = this.supportHeight(piece);
      }
    }
  };
  var CAPACITY2 = 400;
  var UP14 = [0, 1, 0];
  var DEFAULT_LIFE2 = 60;
  var DEFAULT_GROW = 1.2;
  var EVAPORATION = { fuel: [6, 5], water: [40, 20] };
  function createDecal() {
    return { on: false, x: 0, y: 0, z: 0, sx: 0, sy: 0, t: 0, life: 0, grow: 0, color: 0, normal: UP14, fluid: void 0, dryColor: -1, dryAt: 0, dryTime: 0 };
  }
  var DecalPool = class {
    constructor(context) {
      __publicField(this, "context", context);
      __publicField(this, "decals", Array.from({ length: CAPACITY2 }, createDecal));
      __publicField(this, "count", 0);
      __publicField(this, "next", 0);
    }
    add(x, y, z, size, color, options = {}) {
      const random = this.context.random;
      const index = this.next++ % CAPACITY2;
      const decal2 = this.decals[index];
      const normal = options.n ?? UP14;
      random.between(0, 6.28);
      const offset = 4e-3 + index % 40 * 4e-4;
      decal2.on = true;
      decal2.x = x + normal[0] * offset;
      decal2.y = y + normal[1] * offset;
      decal2.z = z + normal[2] * offset;
      decal2.sx = size * (options.ar ? 1 : random.between(0.8, 1.2));
      decal2.sy = size * (options.ar || random.between(0.65, 1.1));
      decal2.t = -(options.delay || 0);
      decal2.grow = options.grow ?? DEFAULT_GROW;
      decal2.life = options.life || DEFAULT_LIFE2;
      decal2.color = color;
      decal2.normal = normal;
      const fluid = options.fluid ?? (options.dark ? "blood" : void 0);
      decal2.fluid = fluid;
      decal2.dryAt = options.dark && !options.fluid ? 0 : options.dryAt ?? (fluid === "blood" || fluid === "bile" ? 40 : 0);
      decal2.dryTime = options.dark && !options.fluid ? options.dark : options.dryT ?? (fluid === "blood" || fluid === "bile" ? 30 : 0);
      decal2.dryColor = options.dry ?? (fluid === "bile" ? 4080160 : -1);
    }
    clear() {
      for (const decal2 of this.decals) decal2.on = false;
      this.count = 0;
    }
    /**
     * Takes away the marks inside a box: world `center`, `half` extents along the axes of the world `rotation` (a quaternion, x y z w; none means the
     * world axes). The surface they were on is gone (a brick came out of a wall with its bullet holes). Returns how many went.
     */
    clearInside(center, half, rotation2 = [0, 0, 0, 1]) {
      const qx = -rotation2[0], qy = -rotation2[1], qz = -rotation2[2], qw = rotation2[3];
      let gone = 0;
      for (const decal2 of this.decals) {
        if (!decal2.on) continue;
        const vx2 = decal2.x - center[0], vy2 = decal2.y - center[1], vz2 = decal2.z - center[2];
        const tx = 2 * (qy * vz2 - qz * vy2), ty = 2 * (qz * vx2 - qx * vz2), tz = 2 * (qx * vy2 - qy * vx2);
        const lx = vx2 + qw * tx + (qy * tz - qz * ty), ly = vy2 + qw * ty + (qz * tx - qx * tz), lz = vz2 + qw * tz + (qx * ty - qy * tx);
        if (Math.abs(lx) > half[0] || Math.abs(ly) > half[1] || Math.abs(lz) > half[2]) continue;
        decal2.on = false;
        gone++;
      }
      return gone;
    }
    update(dt) {
      this.count = 0;
      for (const decal2 of this.decals) {
        if (!decal2.on) continue;
        this.count++;
        decal2.t += dt;
        if (decal2.t < 0) continue;
        decal2.life -= dt;
        if (decal2.life <= 0) {
          decal2.on = false;
          continue;
        }
        const evaporation = decal2.fluid === "fuel" || decal2.fluid === "water" ? EVAPORATION[decal2.fluid] : void 0;
        if (evaporation && (decal2.t - evaporation[0]) / evaporation[1] >= 1) decal2.on = false;
      }
    }
  };
  function rotate(q, v) {
    const [qx, qy, qz, qw] = q;
    const ix = qw * v[0] + qy * v[2] - qz * v[1];
    const iy = qw * v[1] + qz * v[0] - qx * v[2];
    const iz = qw * v[2] + qx * v[1] - qy * v[0];
    const iw = -qx * v[0] - qy * v[1] - qz * v[2];
    return [ix * qw + iw * -qx + iy * -qz - iz * -qy, iy * qw + iw * -qy + iz * -qx - ix * -qz, iz * qw + iw * -qz + ix * -qy - iy * -qx];
  }
  function carriedPoint(carried) {
    const { carrier, local: local2 } = carried;
    const turned = carrier.orientation ? rotate(carrier.orientation, local2) : local2;
    return [carrier.origin[0] + turned[0], carrier.origin[1] + turned[1], carrier.origin[2] + turned[2]];
  }
  var CAPACITY3 = 400;
  var IDENTITY = [0, 0, 0, 1];
  function multiply(a, b) {
    const [ax, ay, az, aw] = a;
    const [bx, by, bz, bw] = b;
    return [aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz];
  }
  var aboutX = (angle) => [Math.sin(angle / 2), 0, 0, Math.cos(angle / 2)];
  var MeshPool = class {
    constructor(capacity = CAPACITY3) {
      __publicField(this, "capacity", capacity);
      __publicField(this, "particles", []);
      __publicField(this, "serial", 0);
    }
    get count() {
      return this.particles.length;
    }
    spawn(options, frame = IDENTITY, carried) {
      const velocity = options.v ?? [0, 0, 0];
      const world = options.wv ?? [0, 0, 0];
      const particle = {
        id: ++this.serial,
        shape: options.shape,
        radius: options.r,
        height: options.h ?? 0,
        segments: options.seg ?? 0,
        segments2: options.seg2 ?? 0,
        color: options.c0,
        additive: options.add === true,
        lit: options.lit === true,
        x: options.p[0],
        y: options.p[1],
        z: options.p[2],
        frame: options.roll ? multiply(frame, aboutX(options.roll)) : frame,
        roll: options.roll ? aboutX(options.roll) : void 0,
        carried,
        drift: [0, 0, 0],
        at: options.at ?? [0, 0, 0],
        rx: options.rot?.[0] ?? 0,
        ry: options.rot?.[1] ?? 0,
        rz: options.rot?.[2] ?? 0,
        scale: 1,
        opacity: options.a,
        age: 0,
        life: options.life,
        vx: velocity[0] + world[0],
        vy: velocity[1] + world[1],
        vz: velocity[2] + world[2],
        spin: options.spin ?? [0, 0, 0],
        gravity: options.g ?? 0,
        drag: options.drag ?? 0,
        grow: options.grow ?? 0,
        ramp: options.ramp,
        fade: options.fade === true,
        startOpacity: options.a
      };
      this.particles.push(particle);
      if (this.particles.length > this.capacity) this.particles.shift();
      return particle;
    }
    update(dt) {
      const live = this.particles;
      for (let index = 0; index < live.length; index++) {
        const particle = live[index];
        particle.age += dt;
        if (particle.ramp ? particle.age >= particle.life : particle.age > particle.life) {
          live.splice(index--, 1);
          continue;
        }
        if (particle.fade) particle.opacity = Math.max(0, particle.startOpacity * (1 - particle.age / particle.life));
        particle.vy -= particle.gravity * dt;
        if (particle.drag) {
          const keep2 = Math.max(0, 1 - particle.drag * dt);
          particle.vx *= keep2;
          particle.vy *= keep2;
          particle.vz *= keep2;
        }
        if (particle.carried) this.ride(particle, dt);
        else {
          particle.x += particle.vx * dt;
          particle.y += particle.vy * dt;
          particle.z += particle.vz * dt;
        }
        particle.rx += particle.spin[0] * dt;
        particle.ry += particle.spin[1] * dt;
        particle.rz += particle.spin[2] * dt;
        if (particle.grow) particle.scale *= 1 + particle.grow * dt;
        if (particle.ramp) particle.scale = particle.ramp[0] + Math.min(1, particle.age / particle.life) * particle.ramp[1];
      }
    }
    clear() {
      this.particles.length = 0;
    }
    /** Puts every carried piece where its carrier is now (after the frame moved the thing it belongs to). */
    follow() {
      for (const particle of this.particles) if (particle.carried) this.place(particle);
    }
    /** A carried piece: how far its own velocity took it, then its place on the carrier. */
    ride(particle, dt) {
      const drift = particle.drift;
      drift[0] += particle.vx * dt;
      drift[1] += particle.vy * dt;
      drift[2] += particle.vz * dt;
      this.place(particle);
    }
    /** A carried piece's place on the carrier now plus its drift, turned with the carrier. */
    place(particle) {
      const carried = particle.carried;
      if (!carried) return;
      const drift = particle.drift;
      const [x, y, z] = carriedPoint(carried);
      particle.x = x + drift[0];
      particle.y = y + drift[1];
      particle.z = z + drift[2];
      const turn = carried.carrier.orientation;
      if (turn) particle.frame = particle.roll ? multiply(turn, particle.roll) : turn;
    }
  };
  var DEFAULT_FADE_IN = 0.1;
  var FLOATS_PER_VECTOR = 3;
  var BYTE_MAX2 = 255;
  var CARRIED_GRAVITY = 3;
  var PAD_OF_SIZE3 = 0.35;
  var INNER_OF_SIZE = 0.5;
  var SpritePool = class {
    constructor(capacity, context) {
      __publicField(this, "capacity", capacity);
      __publicField(this, "context", context);
      __publicField(this, "count", 0);
      __publicField(this, "position");
      __publicField(this, "velocity");
      __publicField(this, "colorStart");
      __publicField(this, "colorEnd");
      __publicField(this, "life");
      __publicField(this, "maxLife");
      __publicField(this, "startSize");
      __publicField(this, "growth");
      __publicField(this, "startAlpha");
      __publicField(this, "gravity");
      __publicField(this, "drag");
      __publicField(this, "fadeIn");
      __publicField(this, "groundMode");
      __publicField(this, "decalSize");
      __publicField(this, "color");
      __publicField(this, "size");
      __publicField(this, "alpha");
      __publicField(this, "vectorArrays");
      __publicField(this, "scalarArrays");
      __publicField(this, "direction", { x: 0, y: 0, z: 0 });
      __publicField(this, "unit", { x: 0, y: 0, z: 0 });
      const vectorArray = () => new Float32Array(capacity * FLOATS_PER_VECTOR);
      const scalarArray = () => new Float32Array(capacity);
      this.position = vectorArray();
      this.velocity = vectorArray();
      this.colorStart = vectorArray();
      this.colorEnd = vectorArray();
      this.color = vectorArray();
      this.life = scalarArray();
      this.maxLife = scalarArray();
      this.startSize = scalarArray();
      this.growth = scalarArray();
      this.startAlpha = scalarArray();
      this.gravity = scalarArray();
      this.drag = scalarArray();
      this.fadeIn = scalarArray();
      this.decalSize = scalarArray();
      this.size = scalarArray();
      this.alpha = scalarArray();
      this.groundMode = new Uint8Array(capacity);
      this.vectorArrays = [this.position, this.velocity, this.colorStart, this.colorEnd];
      this.scalarArrays = [this.life, this.maxLife, this.startSize, this.growth, this.startAlpha, this.gravity, this.drag, this.fadeIn, this.groundMode, this.decalSize];
    }
    spawn(options) {
      if (this.count >= this.capacity) return;
      const random = this.context.random;
      const index = this.count++;
      const offset = index * FLOATS_PER_VECTOR;
      let [x, y, z] = options.p;
      if (options.r) {
        randomUnit(random, this.unit);
        const reach = Math.cbrt(random.next()) * options.r;
        x += this.unit.x * reach;
        y += this.unit.y * reach * (options.flat ? 0 : 1);
        z += this.unit.z * reach;
      }
      if (options.box) {
        x += random.between(-options.box[0], options.box[0]);
        y += random.between(-options.box[1], options.box[1]);
        z += random.between(-options.box[2], options.box[2]);
      }
      this.position[offset] = x;
      this.position[offset + 1] = y;
      this.position[offset + 2] = z;
      coneDirection(random, options.dir, options.cone ?? 3.2, this.direction);
      const speed = drawRange(random, options.sp);
      this.velocity[offset] = this.direction.x * speed + (options.v ? options.v[0] : 0);
      this.velocity[offset + 1] = this.direction.y * speed + (options.v ? options.v[1] : 0);
      this.velocity[offset + 2] = this.direction.z * speed + (options.v ? options.v[2] : 0);
      const start = hexToRgb(options.c0 ?? 16777215);
      const end = options.c1 != null ? hexToRgb(options.c1) : start;
      for (let channel = 0; channel < FLOATS_PER_VECTOR; channel++) {
        this.colorStart[offset + channel] = start[channel];
        this.colorEnd[offset + channel] = end[channel];
      }
      this.life[index] = this.maxLife[index] = drawRange(random, options.life || 1);
      this.startSize[index] = drawRange(random, options.size || 0.1);
      this.growth[index] = options.grow || 1;
      this.startAlpha[index] = options.a ?? 1;
      this.gravity[index] = options.g || 0;
      this.drag[index] = options.drag || 0;
      this.fadeIn[index] = options.fi ?? DEFAULT_FADE_IN;
      this.groundMode[index] = options.gnd || 0;
      this.decalSize[index] = options.ds ? drawRange(random, options.ds) : 0.1;
    }
    kill(index) {
      const last = --this.count;
      if (index === last) return;
      for (const array of this.vectorArrays) {
        for (let component = 0; component < FLOATS_PER_VECTOR; component++) array[index * FLOATS_PER_VECTOR + component] = array[last * FLOATS_PER_VECTOR + component];
      }
      for (const array of this.scalarArrays) array[index] = array[last];
    }
    clear() {
      this.count = 0;
    }
    update(dt, leaveDecal) {
      const { position, velocity } = this;
      const confiner = this.context.confiner;
      for (let index = this.count - 1; index >= 0; index--) {
        this.life[index] -= dt;
        if (this.life[index] <= 0) {
          this.kill(index);
          continue;
        }
        const offset = index * FLOATS_PER_VECTOR;
        const age = 1 - this.life[index] / this.maxLife[index];
        velocity[offset + 1] -= this.gravity[index] * dt;
        const factor = Math.max(0, 1 - this.drag[index] * dt);
        velocity[offset] *= factor;
        velocity[offset + 1] *= factor;
        velocity[offset + 2] *= factor;
        const x0 = position[offset];
        const y0 = position[offset + 1];
        const z0 = position[offset + 2];
        position[offset] += velocity[offset] * dt;
        position[offset + 1] += velocity[offset + 1] * dt;
        position[offset + 2] += velocity[offset + 2] * dt;
        if (confiner && !confiner.empty && Math.abs(this.gravity[index]) < CARRIED_GRAVITY) {
          const size = this.startSize[index] * (1 + (this.growth[index] - 1) * age);
          if (confiner.confine(x0, y0, z0, position[offset], position[offset + 1], position[offset + 2], size * PAD_OF_SIZE3, dt, size * INNER_OF_SIZE)) {
            const out = confiner.out;
            position[offset] = out.x;
            position[offset + 1] = out.y;
            position[offset + 2] = out.z;
            const [vx2, vy2, vz2] = slideAlong(out, velocity[offset], velocity[offset + 1], velocity[offset + 2]);
            velocity[offset] = vx2;
            velocity[offset + 1] = vy2;
            velocity[offset + 2] = vz2;
          }
        }
        const mode = this.groundMode[index];
        if (mode) {
          const groundHeight = this.context.groundAt(position[offset], position[offset + 2]);
          if (position[offset + 1] < groundHeight) {
            if (mode === 1) {
              this.kill(index);
              continue;
            }
            if (mode === 2) {
              position[offset + 1] = groundHeight + 1e-3;
              velocity[offset + 1] *= -0.3;
              velocity[offset] *= 0.55;
              velocity[offset + 2] *= 0.55;
            }
            if (mode === 3) {
              if (this.context.quality.level < 2) {
                const red = this.colorStart[offset] * BYTE_MAX2 << 16;
                const green = this.colorStart[offset + 1] * BYTE_MAX2 << 8;
                leaveDecal(position[offset], groundHeight, position[offset + 2], this.decalSize[index], red | green | this.colorStart[offset + 2] * BYTE_MAX2, { grow: 0.15, fluid: "blood" });
              }
              this.kill(index);
              continue;
            }
          }
        }
        this.size[index] = this.startSize[index] * (1 + (this.growth[index] - 1) * age);
        const fadeIn = this.fadeIn[index];
        this.alpha[index] = this.startAlpha[index] * (fadeIn > 0 && age < fadeIn ? age / fadeIn : 1 - (age - fadeIn) / (1 - fadeIn));
        for (let channel = 0; channel < FLOATS_PER_VECTOR; channel++) this.color[offset + channel] = lerp(this.colorStart[offset + channel], this.colorEnd[offset + channel], age);
      }
    }
  };
  var FLOATS_PER_VECTOR2 = 3;
  var SEGMENT_FLOATS = 6;
  var TAIL_BRIGHTNESS = 0.15;
  var StreakPool = class {
    constructor(capacity, context) {
      __publicField(this, "capacity", capacity);
      __publicField(this, "context", context);
      __publicField(this, "count", 0);
      __publicField(this, "point");
      __publicField(this, "velocity");
      __publicField(this, "colorStart");
      __publicField(this, "colorEnd");
      __publicField(this, "life");
      __publicField(this, "maxLife");
      __publicField(this, "length");
      __publicField(this, "gravity");
      __publicField(this, "drag");
      __publicField(this, "groundMode");
      __publicField(this, "startAlpha");
      __publicField(this, "segment");
      __publicField(this, "segmentColor");
      __publicField(this, "vectorArrays");
      __publicField(this, "scalarArrays");
      __publicField(this, "direction", { x: 0, y: 0, z: 0 });
      const vectorArray = () => new Float32Array(capacity * FLOATS_PER_VECTOR2);
      const scalarArray = () => new Float32Array(capacity);
      this.point = vectorArray();
      this.velocity = vectorArray();
      this.colorStart = vectorArray();
      this.colorEnd = vectorArray();
      this.life = scalarArray();
      this.maxLife = scalarArray();
      this.length = scalarArray();
      this.gravity = scalarArray();
      this.drag = scalarArray();
      this.startAlpha = scalarArray();
      this.groundMode = new Uint8Array(capacity);
      this.segment = new Float32Array(capacity * SEGMENT_FLOATS);
      this.segmentColor = new Float32Array(capacity * SEGMENT_FLOATS);
      this.vectorArrays = [this.point, this.velocity, this.colorStart, this.colorEnd];
      this.scalarArrays = [this.life, this.maxLife, this.length, this.gravity, this.drag, this.groundMode, this.startAlpha];
    }
    spawn(options) {
      if (this.count >= this.capacity) return;
      const random = this.context.random;
      const index = this.count++;
      const offset = index * FLOATS_PER_VECTOR2;
      let [x, y, z] = options.p;
      if (options.box) {
        x += random.between(-options.box[0], options.box[0]);
        y += random.between(-options.box[1], options.box[1]);
        z += random.between(-options.box[2], options.box[2]);
      }
      this.point[offset] = x;
      this.point[offset + 1] = y;
      this.point[offset + 2] = z;
      coneDirection(random, options.dir, options.cone ?? 3.2, this.direction);
      const speed = drawRange(random, options.sp);
      this.velocity[offset] = this.direction.x * speed + (options.v ? options.v[0] : 0);
      this.velocity[offset + 1] = this.direction.y * speed + (options.v ? options.v[1] : 0);
      this.velocity[offset + 2] = this.direction.z * speed + (options.v ? options.v[2] : 0);
      const start = hexToRgb(options.c0 ?? 16765056);
      const end = options.c1 != null ? hexToRgb(options.c1) : start;
      for (let channel = 0; channel < FLOATS_PER_VECTOR2; channel++) {
        this.colorStart[offset + channel] = start[channel];
        this.colorEnd[offset + channel] = end[channel];
      }
      this.life[index] = this.maxLife[index] = drawRange(random, options.life || 0.4);
      this.length[index] = options.len || 0.02;
      this.gravity[index] = options.g || 0;
      this.drag[index] = options.drag || 0;
      this.groundMode[index] = options.gnd || 0;
      this.startAlpha[index] = options.a ?? 1;
    }
    kill(index) {
      const last = --this.count;
      if (index === last) return;
      for (const array of this.vectorArrays) {
        for (let component = 0; component < FLOATS_PER_VECTOR2; component++) array[index * FLOATS_PER_VECTOR2 + component] = array[last * FLOATS_PER_VECTOR2 + component];
      }
      for (const array of this.scalarArrays) array[index] = array[last];
    }
    clear() {
      this.count = 0;
    }
    update(dt) {
      const { point, velocity } = this;
      for (let index = this.count - 1; index >= 0; index--) {
        this.life[index] -= dt;
        if (this.life[index] <= 0) {
          this.kill(index);
          continue;
        }
        const offset = index * FLOATS_PER_VECTOR2;
        const age = 1 - this.life[index] / this.maxLife[index];
        velocity[offset + 1] -= this.gravity[index] * dt;
        const factor = Math.max(0, 1 - this.drag[index] * dt);
        velocity[offset] *= factor;
        velocity[offset + 1] *= factor;
        velocity[offset + 2] *= factor;
        point[offset] += velocity[offset] * dt;
        point[offset + 1] += velocity[offset + 1] * dt;
        point[offset + 2] += velocity[offset + 2] * dt;
        if (this.groundMode[index]) {
          const groundHeight = this.context.groundAt(point[offset], point[offset + 2]);
          if (point[offset + 1] < groundHeight) {
            if (this.groundMode[index] === 1) {
              this.kill(index);
              continue;
            }
            point[offset + 1] = groundHeight + 1e-3;
            velocity[offset + 1] *= -0.35;
            velocity[offset] *= 0.6;
            velocity[offset + 2] *= 0.6;
          }
        }
        const length = this.length[index];
        const alpha = this.startAlpha[index] * (1 - age);
        const at3 = index * SEGMENT_FLOATS;
        this.segment[at3] = point[offset];
        this.segment[at3 + 1] = point[offset + 1];
        this.segment[at3 + 2] = point[offset + 2];
        this.segment[at3 + 3] = point[offset] - velocity[offset] * length;
        this.segment[at3 + 4] = point[offset + 1] - velocity[offset + 1] * length;
        this.segment[at3 + 5] = point[offset + 2] - velocity[offset + 2] * length;
        for (let channel = 0; channel < FLOATS_PER_VECTOR2; channel++) {
          const shade = lerp(this.colorStart[offset + channel], this.colorEnd[offset + channel], age) * alpha;
          this.segmentColor[at3 + channel] = shade;
          this.segmentColor[at3 + 3 + channel] = shade * TAIL_BRIGHTNESS;
        }
      }
    }
  };
  var RING_CAPACITY = 120;
  var LIGHT_CAPACITY = 4;
  var UP15 = [0, 1, 0];
  var DEFAULT_LIGHT_DISTANCE = 14;
  var WaveRingPool = class {
    constructor() {
      __publicField(this, "rings", Array.from({ length: RING_CAPACITY }, () => ({ on: false, point: UP15, from: 0, to: 0, t: 0, duration: 1, color: 0, normal: UP15, hold: 0 })));
      __publicField(this, "count", 0);
      __publicField(this, "next", 0);
    }
    add(point, from, to, duration, color, normal, hold) {
      const ring2 = this.rings[this.next++ % RING_CAPACITY];
      ring2.on = true;
      ring2.point = [point[0], point[1], point[2]];
      ring2.from = from;
      ring2.to = to;
      ring2.t = 0;
      ring2.duration = duration;
      ring2.color = color;
      ring2.normal = normal ?? UP15;
      ring2.hold = hold || 0;
    }
    clear() {
      for (const ring2 of this.rings) ring2.on = false;
      this.count = 0;
    }
    update(dt) {
      this.count = 0;
      for (const ring2 of this.rings) {
        if (!ring2.on) continue;
        this.count++;
        ring2.t += dt;
        if (ring2.t / ring2.duration >= 1 && !ring2.hold) ring2.on = false;
      }
    }
  };
  var FlashLightPool = class {
    constructor(context) {
      __publicField(this, "context", context);
      __publicField(this, "lights", Array.from({ length: LIGHT_CAPACITY }, () => ({ x: 0, y: 0, z: 0, color: 16760944, distance: DEFAULT_LIGHT_DISTANCE, peak: 0, duration: 1, t: 0, intensity: 0, steady: false })));
      __publicField(this, "fire", [
        { x: 0, y: 0, z: 0, intensity: 0 },
        { x: 0, y: 0, z: 0, intensity: 0 }
      ]);
      __publicField(this, "next", 0);
    }
    get lit() {
      return this.lights.filter((light) => light.intensity > 0).length;
    }
    flash(point, color, intensity, duration, distance, force, steady) {
      const { level } = this.context.quality;
      if (level >= 1 && !force) return void 0;
      if (level >= 2 && force !== "boom") return void 0;
      const light = this.lights[this.next++ % LIGHT_CAPACITY];
      light.x = point[0];
      light.y = point[1];
      light.z = point[2];
      light.color = color;
      light.distance = distance || DEFAULT_LIGHT_DISTANCE;
      light.peak = intensity;
      light.duration = duration;
      light.t = 0;
      light.steady = steady === true;
      light.intensity = intensity;
      light.carried = void 0;
      return light;
    }
    clear() {
      for (const light of this.lights) light.intensity = 0;
      for (const light of this.fire) light.intensity = 0;
    }
    /** Puts every carried light that burns where its carrier is now. */
    follow() {
      for (const light of this.lights) if (light.intensity > 0 && light.carried) [light.x, light.y, light.z] = carriedPoint(light.carried);
    }
    update(dt) {
      for (const light of this.lights) {
        if (light.intensity <= 0) continue;
        light.t += dt;
        const age = light.t / light.duration;
        light.intensity = age >= 1 ? 0 : light.steady ? light.peak : light.peak * (1 - age) * (1 - age);
        if (light.carried) [light.x, light.y, light.z] = carriedPoint(light.carried);
      }
    }
  };
  var QUALITY_MULTIPLIERS = [1, 0.5, 0.2];
  var FIRE_FLICKER_SWAY = 0.25;
  var FIRE_FLICKER_JITTER = 0.08;
  var LENS_FADE = 0.16;
  function rotate2(q, v) {
    const [qx, qy, qz, qw] = q;
    const ix = qw * v[0] + qy * v[2] - qz * v[1];
    const iy = qw * v[1] + qz * v[0] - qx * v[2];
    const iz = qw * v[2] + qx * v[1] - qy * v[0];
    const iw = -qx * v[0] - qy * v[1] - qz * v[2];
    return [ix * qw + iw * -qx + iy * -qz - iz * -qy, iy * qw + iw * -qy + iz * -qx - ix * -qz, iz * qw + iw * -qz + ix * -qy - iy * -qx];
  }
  function workshopGround(x, z) {
    return z < -2.9 && z > -4.5 && Math.abs(x) < 13 ? 0.12 : 0;
  }
  var WorkshopEngine = class {
    constructor(options) {
      __publicField(this, "context");
      __publicField(this, "add");
      __publicField(this, "normal");
      __publicField(this, "streaks");
      __publicField(this, "debris");
      __publicField(this, "decals");
      __publicField(this, "rings", new WaveRingPool());
      __publicField(this, "lights");
      __publicField(this, "rain", new RainField(this));
      __publicField(this, "meshes", new MeshPool());
      __publicField(this, "screen", createScreenState());
      __publicField(this, "lens", []);
      __publicField(this, "post", {});
      __publicField(this, "placement");
      __publicField(this, "accumulators", /* @__PURE__ */ new Map());
      const profile = options.profile ?? PROFILES.high;
      this.context = { random: options.random, debrisRest: options.debrisRest ?? "face", groundAt: options.groundAt ?? workshopGround, quality: { level: 0, mult: 1 }, trace: options.trace, ...options.confiner ? { confiner: options.confiner } : {} };
      this.add = new SpritePool(profile.sprites.add, this.context);
      this.normal = new SpritePool(profile.sprites.normal, this.context);
      this.streaks = new StreakPool(profile.streaks, this.context);
      this.debris = new DebrisPool(this.context);
      this.decals = new DecalPool(this.context);
      this.lights = new FlashLightPool(this.context);
    }
    /**
     * Turns on the touch of the debris pieces (a game's world; the Workshop page's recording has none): they pile on the pieces at rest under them, and the
     * upright bodies `obstacles` answers (the player, asked once a frame while a piece moves) stop them and push them. `null` turns it off.
     */
    setDebrisContacts(obstacles) {
      if (obstacles) this.context.debrisContacts = { obstacles };
      else delete this.context.debrisContacts;
    }
    get random() {
      return this.context.random;
    }
    get quality() {
      return this.context.quality.level;
    }
    setQuality(level) {
      this.context.quality.level = level;
      this.context.quality.mult = QUALITY_MULTIPLIERS[level] ?? 1;
    }
    /** `n` (W340): a count thinned by the quality level, never to zero when something was asked. */
    scaled(count) {
      return Math.max(count > 0 ? 1 : 0, Math.round(count * this.context.quality.mult));
    }
    /** A point of the recipe's space in the world (`undefined` placement: as is). */
    place(point) {
      const placement = this.placement;
      if (!placement) return point;
      const { anchor, origin, yaw, orientation } = placement;
      if (orientation) {
        const turned = rotate2(orientation, [point[0] - anchor[0], point[1] - anchor[1], point[2] - anchor[2]]);
        return [origin[0] + turned[0], origin[1] + turned[1], origin[2] + turned[2]];
      }
      const x = point[0] - anchor[0];
      const z = point[2] - anchor[2];
      const cos2 = Math.cos(yaw);
      const sin2 = Math.sin(yaw);
      return [origin[0] + cos2 * x + sin2 * z, origin[1] + point[1] - anchor[1], origin[2] - sin2 * x + cos2 * z];
    }
    /** A point of the recipe's space from the anchor, turned by the placement's yaw when it has no orientation (the carrier turns the rest). */
    local(point) {
      const placement = this.placement;
      if (!placement) return point;
      const offset = [point[0] - placement.anchor[0], point[1] - placement.anchor[1], point[2] - placement.anchor[2]];
      if (placement.carrier?.orientation) return offset;
      const turned = this.place(point);
      return [turned[0] - placement.origin[0], turned[1] - placement.origin[1], turned[2] - placement.origin[2]];
    }
    /** A direction or velocity of the recipe's space in the world. */
    turn(vector2) {
      const placement = this.placement;
      if (!placement) return vector2;
      if (placement.orientation) return rotate2(placement.orientation, vector2);
      const cos2 = Math.cos(placement.yaw);
      const sin2 = Math.sin(placement.yaw);
      return [cos2 * vector2[0] + sin2 * vector2[2], vector2[1], -sin2 * vector2[0] + cos2 * vector2[2]];
    }
    placed(options) {
      if (!this.placement) return options;
      return { ...options, p: this.place(options.p), ...options.dir ? { dir: this.turn(options.dir) } : {}, ...options.v ? { v: this.turn(options.v) } : {} };
    }
    spawn(system, recipe) {
      const options = this.placed(recipe);
      this.context.trace?.(system, [options]);
      if (system === "add") this.add.spawn(options);
      else if (system === "normal") this.normal.spawn(options);
      else this.streaks.spawn(options);
    }
    burst(system, count, options) {
      const total = this.scaled(count);
      for (let spawned = 0; spawned < total; spawned++) this.spawn(system, options);
    }
    /** `emit` (W343-345): `rate` per second, thinned by the quality, carried over between frames under `key`. `options` is read again for every particle. */
    emit(key, system, rate, dt, options) {
      let carried = (this.accumulators.get(key) ?? 0) + rate * this.context.quality.mult * dt;
      while (carried >= 1) {
        carried -= 1;
        this.spawn(system, options());
      }
      this.accumulators.set(key, carried);
    }
    /** A solid particle (a cone, a sphere): the group sits at `p` turned by the placement, `v` is turned with it and `wv` is not. */
    mesh(recipe) {
      const placement = this.placement;
      const options = placement ? { ...recipe, p: this.place(recipe.p), ...recipe.v ? { v: this.turn(recipe.v) } : {} } : recipe;
      this.context.trace?.("mesh", [options]);
      const grouped = recipe.at !== void 0 || recipe.roll !== void 0;
      const carried = placement?.carrier && grouped ? { carrier: placement.carrier, local: this.local(recipe.p) } : void 0;
      return this.meshes.spawn(options, placement && grouped ? placement.orientation ?? [0, Math.sin(placement.yaw / 2), 0, Math.cos(placement.yaw / 2)] : void 0, carried);
    }
    debrisPiece(recipe) {
      const options = this.placed(recipe);
      if (this.context.trace) {
        const { mass: _mass, material: _material, ...pageCall } = options;
        this.context.trace("debris", [pageCall]);
      }
      this.debris.spawn(options);
    }
    /**
     * Lends the host's rigid bodies to the big debris pieces (`EffectRigidDebris`): a piece with a `mass` or `material` of its own, or as long as
     * `RIGID_MIN_SIDE`, is moved by a body from then on. `null` takes them back (the pieces already moved by one keep it until they go).
     */
    setRigidDebris(port) {
      if (port) this.context.rigidDebris = port;
      else delete this.context.rigidDebris;
    }
    decal(recipe) {
      let args = recipe;
      if (this.placement) {
        const [x, y, z] = this.place([recipe[0], recipe[1], recipe[2]]);
        const options = recipe[5];
        const normal = options?.n ? this.turn(options.n) : void 0;
        const onFloor = !normal;
        args = [x, onFloor ? this.context.groundAt(x, z) : y, z, recipe[3], recipe[4], normal ? { ...options, n: normal } : options];
      }
      this.context.trace?.("decal", args);
      this.decals.add(args[0], args[1], args[2], args[3], args[4], args[5]);
    }
    ring(recipe) {
      const args = this.placement ? [this.place(recipe[0]), recipe[1], recipe[2], recipe[3], recipe[4], recipe[5] && this.turn(recipe[5]), recipe[6]] : recipe;
      this.context.trace?.("ring", args);
      this.rings.add(args[0], args[1], args[2], args[3], args[4], args[5], args[6]);
    }
    /** `steady` (a seventh number): the light holds its intensity for its duration and goes out, where the Workshop's fades with the square of its age. */
    flash(recipe) {
      const placement = this.placement;
      const args = placement ? [this.place(recipe[0]), recipe[1], recipe[2], recipe[3], recipe[4], recipe[5], recipe[6]] : recipe;
      this.context.trace?.("flash", args.slice(0, 6));
      const light = this.lights.flash(args[0], args[1], args[2], args[3], args[4], args[5], args[6]);
      if (light && placement?.carrier) light.carried = { carrier: placement.carrier, local: this.local(recipe[0]) };
    }
    /** `fireLight` (W400): sways with the clock and flickers with one draw. */
    fireLight(slot, recipe, intensity, time) {
      const light = this.lights.fire[slot];
      const point = this.place(recipe);
      light.x = point[0];
      light.y = point[1];
      light.z = point[2];
      light.intensity = intensity * (0.75 + FIRE_FLICKER_SWAY * Math.sin(time * 23) * Math.sin(time * 7.3) + this.random.between(-FIRE_FLICKER_JITTER, FIRE_FLICKER_JITTER));
    }
    lensBlob(x, y, radius, color, alpha) {
      this.lens.push({ x, y, radius, color, alpha, fall: this.random.between(2, 8) });
    }
    /** The order of the page's loop (W1285-1287): the sprites, streaks, debris, decals, rings and lights, then the screen and its lens. */
    update(dt) {
      const leaveDecal = (x, y, z, size, color, options) => {
        this.decal([x, y, z, size, color, options]);
      };
      this.add.update(dt, leaveDecal);
      this.normal.update(dt, leaveDecal);
      this.streaks.update(dt);
      this.debris.update(dt);
      this.decals.update(dt);
      this.rings.update(dt);
      this.meshes.update(dt);
      this.lights.update(dt);
      updateScreen(this.screen, dt);
      for (let index = this.lens.length - 1; index >= 0; index--) {
        const blob = this.lens[index];
        blob.alpha -= dt * LENS_FADE;
        blob.y += blob.fall * dt;
        if (blob.alpha <= 0) this.lens.splice(index, 1);
      }
    }
    clear() {
      this.add.clear();
      this.normal.clear();
      this.streaks.clear();
      this.debris.clear();
      this.decals.clear();
      this.rings.clear();
      this.meshes.clear();
      this.lights.clear();
      this.rain.clear();
      this.accumulators.clear();
      resetScreenState(this.screen);
      this.lens.length = 0;
      this.post = {};
    }
  };
  var VFX_LAYERS = ["flash", "fire", "shock", "smoke", "shrapnel", "mark"];
  var VOLUMETRIC_IDS = ["volumetric_fire", "volumetric_smoke", "smoke_trail", "tracer"];
  var FIRE_CAPACITY = 64;
  var TRAIL_CAPACITY = 32;
  var RING_CAPACITY2 = 16;
  var SHOCK_CAPACITY = 16;
  var AUTO_SEED = 625341585;
  function followOf(track) {
    let point = [0, 0, 0];
    return {
      get x() {
        point = track()?.point ?? point;
        return point[0];
      },
      get y() {
        return point[1];
      },
      get z() {
        return point[2];
      }
    };
  }
  function resolveProfile(profile) {
    if (profile === void 0) return PROFILES.medium;
    return typeof profile === "string" ? PROFILES[profile] : profile;
  }
  function scaleDefinition(def, factor) {
    if (factor === 1) return def;
    const mushroom = def.mushroom && { ...def.mushroom, height: def.mushroom.height * factor, radius: def.mushroom.radius * factor };
    const residual = def.residualFires?.map((fire) => ({ ...fire, radius: fire.radius * factor, dx: (fire.dx ?? 0) * factor, dz: (fire.dz ?? 0) * factor }));
    return {
      ...def,
      lethal: def.lethal * factor,
      injury: def.injury * factor,
      visualRadius: def.visualRadius * factor,
      mark: { scorch: def.mark.scorch && def.mark.scorch * factor, crater: def.mark.crater && def.mark.crater * factor, dent: def.mark.dent && def.mark.dent * factor },
      ...mushroom ? { mushroom } : {},
      ...residual ? { residualFires: residual } : {}
    };
  }
  function createVfx(options = {}) {
    const profile = resolveProfile(options.profile);
    const sharedRandom = lehmer(options.seed ?? 1);
    const explosions = options.explosions ?? EXPLOSIONS;
    const aliases = options.aliases ?? EXPLOSION_ALIASES;
    const randomMode = options.randomMode ?? "per_event";
    const wind = { x: DEFAULT_WIND.x, y: DEFAULT_WIND.y, z: DEFAULT_WIND.z };
    if (options.wind) [wind.x, wind.y, wind.z] = options.wind;
    const camera2 = { x: 0, y: 1.6, z: 0 };
    const layers = Object.fromEntries(VFX_LAYERS.map((layer2) => [layer2, true]));
    const ground = options.ground;
    const groundAt = options.groundAt ?? (ground ? (x, z) => ground.heightAt(x, z) : () => 0);
    const handles = { next: 0, events: 0 };
    const low = options.profile === "low";
    const enclosures = new Enclosures(20973 + (options.seed ?? 0));
    const spriteSystem = new SpriteKindSystem({
      capacity: options.sprites?.capacity ?? (low ? 1250 : 2500),
      density: options.sprites?.density ?? (low ? 0.6 : 1),
      seed: 2654435761 + (options.seed ?? 0),
      groundAt,
      gravity: options.gravity ?? DEFAULT_GRAVITY,
      confiner: enclosures,
      ...options.sprites?.kinds ? { kinds: options.sprites.kinds } : {}
    });
    const core = {
      profile,
      confiner: enclosures,
      puffs: createPuffPool(profile.puffs),
      sparks: createSparkPool(profile.sparks),
      glows: createGlowPool(profile.glows),
      chunks: createChunkPool(profile.chunks, sharedRandom),
      fires: createFirePool(FIRE_CAPACITY, sharedRandom),
      trails: createTrailPool(TRAIL_CAPACITY, sharedRandom),
      shocks: createShockPool(SHOCK_CAPACITY),
      rings: createRingPool(RING_CAPACITY2),
      lights: createLightPool(),
      marks: createMarkStore(),
      screen: createScreenState(),
      layers,
      schedule: createSchedule(),
      wind,
      camera: camera2,
      ground,
      bands: options.lod ?? LOD_GAME,
      areaCap: options.areaCap === false ? void 0 : createAreaCap(options.areaCap ?? AREA_CAP_GAME),
      randomMode,
      sharedRandom,
      reducedMotion: options.reducedMotion ?? false,
      debrisRest: options.debrisRest ?? "face",
      gravity: options.gravity ?? DEFAULT_GRAVITY,
      trace: options.trace,
      spawned: { puffs: 0, sparks: 0, chunks: 0, lights: 0 },
      clock: { time: 0, lastBlast: -1, lod: 1, forcedLod: null },
      groundAt,
      ...options.marklessAt ? { marklessAt: options.marklessAt } : {},
      ...options.cratersAt ? { cratersAt: options.cratersAt } : {},
      ...options.groundDebrisAt ? { groundDebrisAt: options.groundDebrisAt } : {},
      emit: (request) => options.onRequest?.(request),
      source: void 0
    };
    function definitionOf(id) {
      return explosions[id] ?? explosions[aliases[id] ?? ""];
    }
    function streamOf(seed) {
      if (randomMode === "shared") return sharedRandom;
      handles.events++;
      return streamFor(seed ?? Math.imul(handles.events, AUTO_SEED) + (options.seed ?? 0));
    }
    function detonate(def, point, call3) {
      const outer = core.source;
      core.source = call3.source;
      try {
        composeExplosion(core, def, { x: point[0], y: point[1], z: point[2], direction: call3.direction, random: call3.random, handle: call3.handle });
      } finally {
        core.source = outer;
      }
    }
    let engine;
    const tracers = [];
    let player;
    const effects = options.effects ?? GAME_EFFECTS;
    const view = { get position() {
      return [camera2.x, camera2.y, camera2.z];
    }, forward: (local2) => [local2[0] ?? 0, local2[1] ?? 0, local2[2] ?? 0] };
    function workshop() {
      return engine ?? (engine = new WorkshopEngine({ random: sharedRandom, profile, groundAt, confiner: enclosures, debrisRest: core.debrisRest }));
    }
    function effectPlayer() {
      return player ?? (player = createEffectPlayer({ engine: workshop(), effects, view }));
    }
    return {
      hostGroundAt: options.markGroundAt ?? options.groundAt,
      play(id, point, playOptions = {}) {
        if (id === "smoke_trail") {
          const values = playOptions.values;
          const handle = ++handles.next;
          const track = playOptions.track;
          addTrail(core, streamOf(playOptions.seed), {
            follow: track ? () => track()?.point ?? null : () => point,
            ...values?.spacing !== void 0 ? { spacing: values.spacing } : {},
            ...values?.radius !== void 0 ? { radius: values.radius } : {},
            ...values?.life !== void 0 ? { life: values.life } : {},
            ...values?.smokeHeat !== void 0 ? { heat: values.smokeHeat } : {},
            ...values?.smokeColor !== void 0 ? { color: hexToLinearRgb(values.smokeColor) } : {}
          }, handle);
          return handle;
        }
        if (id === "tracer") {
          const values = playOptions.values;
          const handle = ++handles.next;
          const track = playOptions.track;
          tracers.push(addTracer(core, workshop().lights, {
            follow: track ? () => track()?.point ?? null : () => point,
            ...values?.life !== void 0 ? { life: values.life } : {},
            ...values?.radius !== void 0 ? { radius: values.radius } : {},
            ...values?.intensity !== void 0 ? { intensity: values.intensity } : {},
            ...values?.color !== void 0 ? { color: values.color } : {}
          }, handle));
          return handle;
        }
        if (id === "volumetric_fire" || id === "volumetric_smoke") {
          const values = playOptions.values;
          const handle = ++handles.next;
          const radius = values?.radius ?? 0.55;
          const smokeOnly = id === "volumetric_smoke";
          addFire(core, streamOf(playOptions.seed), {
            x: point[0],
            y: smokeOnly ? point[1] - smokeRiseOf(radius) : point[1],
            z: point[2],
            r: radius,
            life: values?.life ?? 24,
            ...values?.height !== void 0 ? { h: values.height } : {},
            ...smokeOnly ? { rate: 0 } : values?.rate !== void 0 ? { rate: values.rate } : {},
            ...values?.smoke !== void 0 ? { smoke: values.smoke } : {},
            ...values?.smokeScale !== void 0 ? { smokeScale: values.smokeScale } : {},
            ...values?.smokeHeat !== void 0 ? { smokeHeat: values.smokeHeat } : {},
            ...values?.smokeColor !== void 0 ? { color: hexToLinearRgb(values.smokeColor) } : {},
            ...playOptions.track ? { follow: followOf(playOptions.track), fy: smokeOnly ? -smokeRiseOf(radius) : 0 } : {}
          }, handle);
          return handle;
        }
        if (!(id in effects)) return null;
        const seed = playOptions.seed ?? (randomMode === "shared" ? void 0 : Math.imul(++handles.events, AUTO_SEED) + (options.seed ?? 0));
        return effectPlayer().play(id, [point[0], point[1], point[2]], { ...playOptions, ...seed !== void 0 ? { seed } : {} });
      },
      follow() {
        if (!engine || !player?.retrack()) return false;
        engine.meshes.follow();
        engine.lights.follow();
        return true;
      },
      burst: (kind, point, normal, count, speed, spriteOptions) => spriteSystem.burst(kind, point, normal, count, speed, spriteOptions),
      spawn: (kind, point, velocity, spriteOptions) => spriteSystem.spawn(kind, point, velocity, spriteOptions),
      onLand: (owner, listener) => spriteSystem.onLand(owner, listener),
      sprites: () => spriteSystem,
      workshop,
      peekWorkshop: () => engine,
      effectIds: () => [...Object.keys(effects), ...VOLUMETRIC_IDS.filter((id) => !(id in effects))],
      explosion(id, point, explosionOptions = {}) {
        const base = definitionOf(id);
        if (!base) return null;
        const def = scaleDefinition(base, explosionOptions.scale ?? 1);
        const handle = ++handles.next;
        const direction = explosionOptions.direction && { x: explosionOptions.direction[0], y: explosionOptions.direction[1], z: explosionOptions.direction[2] };
        const random = streamOf(explosionOptions.seed);
        const source = explosionOptions.source;
        if (explosionOptions.delay) core.schedule.at(core.clock.time + explosionOptions.delay, () => detonate(def, point, { direction, random, handle, source }));
        else detonate(def, point, { direction, random, handle, source });
        return handle;
      },
      fire(fireOptions) {
        const handle = ++handles.next;
        const { point, offset, seed, radius, height, smokeColor, ...rest } = fireOptions;
        addFire(core, streamOf(seed), {
          ...rest,
          r: radius,
          ...height !== void 0 ? { h: height } : {},
          x: point[0],
          y: point[1],
          z: point[2],
          fx: offset?.[0] ?? 0,
          fy: offset?.[1] ?? 0,
          fz: offset?.[2] ?? 0,
          ...smokeColor !== void 0 ? { color: hexToLinearRgb(smokeColor) } : {}
        }, handle);
        return handle;
      },
      push(point, radius, speed) {
        spriteSystem.push(point, radius, speed);
        for (const puff3 of core.puffs.items) {
          const dx = puff3.x - point[0];
          const dy = puff3.y - point[1];
          const dz = puff3.z - point[2];
          const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (distance >= radius) continue;
          const strength = speed * (1 - distance / radius) / (distance + 1e-3);
          puff3.vx += dx * strength;
          puff3.vy += dy * strength;
          puff3.vz += dz * strength;
        }
      },
      enclose(id, enclosure) {
        enclosures.set(id, enclosure);
      },
      solid(id, query2) {
        enclosures.solid(id, query2);
      },
      enclosures: () => enclosures,
      stop(handle) {
        player?.stop(handle);
        const fires = core.fires;
        for (let index = fires.items.length - 1; index >= 0; index--) if (fires.items[index].handle === handle) fires.removeAt(index);
        const trails = core.trails;
        for (let index = trails.items.length - 1; index >= 0; index--) if (trails.items[index].handle === handle) trails.removeAt(index);
        for (let index = tracers.length - 1; index >= 0; index--) {
          if (tracers[index].handle !== handle) continue;
          endTracer(tracers[index]);
          tracers.splice(index, 1);
        }
      },
      clearSource(source) {
        const keep2 = (record, gone) => record.source !== gone;
        const drop = (pool) => {
          const before = pool.count;
          pool.compact(keep2, source);
          return before - pool.count;
        };
        return drop(core.fires) + drop(core.trails) + drop(core.puffs) + drop(core.sparks) + drop(core.chunks) + drop(core.glows) + spriteSystem.clearSource(source);
      },
      setLayer(layer2, on) {
        layers[layer2] = on;
      },
      layer: (layer2) => layers[layer2],
      setCamera(position) {
        camera2.x = position[0];
        camera2.y = position[1];
        camera2.z = position[2];
      },
      setWind(next) {
        wind.x = next[0];
        wind.y = next[1];
        wind.z = next[2];
      },
      wind: () => [wind.x, wind.y, wind.z],
      forceLod(scale) {
        core.clock.forcedLod = scale;
      },
      update(dt) {
        core.clock.time += dt;
        core.schedule.update(core.clock.time);
        updateRings(core.rings, dt);
        enclosures.beginPass();
        try {
          updatePuffs(core.puffs, dt, wind, enclosures);
          updateSparks(core.sparks, { dt, groundAt });
          updateTracers(tracers);
          updateGlows(core.glows, dt, camera2);
          updateShocks(core.shocks, core.puffs.items, dt);
          updateChunks(core, dt);
          updateFires(core, dt);
          updateTrails(core);
          updateLights(core.lights, { dt, flashLayer: layers.flash ? 1 : 0, clock: core.clock.time, fires: core.fires.items });
          updateScreen(core.screen, dt);
          spriteSystem.update(dt);
          if (engine) {
            engine.post = {};
            player?.update(dt);
            engine.update(dt);
          }
        } finally {
          enclosures.endPass();
        }
      },
      screen: () => core.screen,
      stats() {
        const lights = core.lights;
        return {
          puffs: core.puffs.count,
          sparks: core.sparks.count,
          glows: core.glows.count,
          chunks: core.chunks.count,
          fires: core.fires.count,
          shocks: core.shocks.count,
          rings: core.rings.count,
          blastLights: lights.blast.filter((light) => light.intensity > 0.05).length,
          fireLights: lights.fire.filter((light) => light.intensity > 0.05).length,
          lastBlast: { ...core.spawned },
          lod: core.clock.lod,
          blastTime: core.clock.lastBlast < 0 ? -1 : core.clock.time - core.clock.lastBlast
        };
      },
      pools: () => ({
        puffs: core.puffs,
        sparks: core.sparks,
        glows: core.glows,
        chunks: core.chunks,
        shocks: core.shocks,
        rings: core.rings,
        lights: core.lights,
        marks: core.marks,
        ground
      }),
      fires: () => core.fires.items,
      onMarks: (listener) => core.marks.subscribe(listener),
      scrape: (mark) => addScrape(core.marks, mark),
      time: () => core.clock.time,
      randomState: () => sharedRandom.state,
      clear() {
        for (const pool of [core.puffs, core.sparks, core.glows, core.chunks, core.fires, core.trails, core.shocks, core.rings]) pool.clear();
        tracers.length = 0;
        core.marks.clear();
        core.schedule.clear();
        core.areaCap?.clear();
        ground?.reset();
        resetLightPool(core.lights);
        resetScreenState(core.screen);
        spriteSystem.clear();
        player?.clear();
        engine?.clear();
        core.clock.time = 0;
        core.clock.lastBlast = -1;
        core.clock.lod = 1;
        core.spawned.puffs = core.spawned.sparks = core.spawned.chunks = core.spawned.lights = 0;
      },
      catalog: () => [.../* @__PURE__ */ new Set([...Object.keys(explosions), ...Object.keys(aliases)])]
    };
  }
  var en = {
    blood_hit: {
      name: "Blood by infection age",
      short: "A mist on the way in, a jet on the way out, a pool that grows. Age changes colour and amount.",
      cost: "\u2264 70 particles",
      costNote: "1 pool \xB7 6 splashes",
      paramLabel: "Age",
      when: "Every bullet or blow that hits a zombie. The blood value comes from the bestiary age: 1.0 \xB7 0.7 \xB7 0.35 \xB7 0.1.",
      look: "Fresh sprays bright red and drips. Recent is burgundy. Old is brown and sparse. Decrepit does not bleed: it gives off black dust and dry flakes. The pool grows for 2 to 4 s and darkens in 60 s.",
      budget: "Up to 70 particles per hit (Fresh), 1 pool and up to 6 splashes on the ground. Drops that land become decals.",
      network: "Cosmetic. Goes in the impact event with 2 bits of age and the seed."
    },
    headshot: {
      name: "Headshot",
      short: "The head bursts, the eyes go out on the same frame and the body drops.",
      cost: "\u2264 70 particles",
      costNote: "8 debris \xB7 1 pool",
      when: "A head hit that kills (bestiary rule: a head kills at once).",
      look: "A red mist around the head, a jet of drops backwards, 6 to 8 pieces of bone and skin, a swap to the burst-neck mesh. The eye glow goes out on the same frame, which is the most readable signal from afar.",
      budget: "20 mist + 35 drops + 8 debris + 1 pool. In the horde only the 12 closest get debris.",
      network: 'Cosmetic. The server already sends "death by head".'
    },
    dismember: {
      name: "Dismemberment",
      short: "The arm comes off whole with physics and the shoulder gushes for half a second.",
      cost: "\u2264 60 particles",
      costNote: "1 limb \xB7 4 splashes",
      when: "Damage to a limb above the threshold (multipliers by region from the bestiary) or an axe blow.",
      look: "The limb becomes a loose piece with physics and bounces. A short pulsing jet from the shoulder, drops that form a trail to the pool. The zombie staggers but keeps walking.",
      budget: "1 limb with physics (counts toward the cap of 300), a jet of up to 60 drops in 0.7 s.",
      network: "The server sends which limb came off. The piece is local; each client simulates its own."
    },
    bloater_cloud: {
      name: "Bloater cloud",
      short: "The belly pulses for 0.5 s, bursts and leaves 4 m of gas for 8 s.",
      cost: "\u2264 180 particles",
      costNote: "server entity",
      when: "Death of the Bloater, by any cause.",
      look: "A 0.5 s warning with the belly swelling, a burst with pieces and a greenish jet, and a low moss-green cloud that undulates on the ground for 8 s. Loose green glows inside the cloud mark the area.",
      budget: "40 large sprites at the burst and up to 60 alive in the cloud, at half resolution. Fade near the camera so it does not paint the whole screen.",
      network: "Server entity (radius 4 m, 8 s): blinds for 5 s, doubles the scent trail and makes people cough. The client only draws."
    },
    screamer_shriek: {
      name: "Screamer shriek",
      short: "A 1.5 s wind-up with steam, a wave on the ground and the horde's eyes light up.",
      cost: "\u2264 150 particles",
      costNote: "3 rings \xB7 aberration",
      when: "The Screamer spots the player and starts the shriek (1.5 s wind-up, calls everyone within 150 m).",
      look: "Head back and steam from the mouth during the wind-up. On the shriek, three pressure rings on the ground, dust raised in the radius, a short chromatic aberration on the screen of whoever is near, and the eyes of nearby zombies flare when they hear.",
      budget: "3 rings, up to 150 dust particles. The screen aberration is a 0.4 s post effect.",
      network: 'The server sends "shriek at X". The screen effect depends on local distance.'
    },
    eyes_in_fog: {
      name: "Eyes in the fog",
      short: "Eye glow that cuts through the fog; runners leave a red trail.",
      cost: "2 sprites/zombie",
      costNote: "0 lights",
      when: "Always, on every zombie. It is the bestiary reading system: eye colour tells the category.",
      look: "Two emissive points with bloom that ignore the fog. The body disappears in the mist at 25 m, the eyes stay readable at 60 m. Runners leave a short trail in the eye colour when they run.",
      budget: "2 sprites per zombie in the same instanced batch as the body. Trail only for runners closer than 30 m. No real light.",
      network: "Nothing goes over the network: it comes from the zombie category."
    },
    corpse_decay: {
      name: "Corpse: darken and dissolve",
      short: "15 minutes in 8 seconds: fall, darken, flies and turn to dust.",
      cost: "\u2264 40 particles",
      costNote: "pool of 400 bodies",
      when: "Zombie death. Bestiary timeline: ragdoll 3 s, frozen mesh, darken, dissolve between 14 and 15 min.",
      look: "The skin loses colour until almost black, the pool dries to brown, flies appear from minute 5 and in the last minute the body sinks and gives off dark dust.",
      budget: "Flies: 6 particles per body, only closer than 10 m. Dust: 40 particles once. The body uses the dissolve shader, no extra particle.",
      network: "The server sends the time of death; each client works out the state."
    },
    reanimation: {
      name: "Reanimation",
      short: "Veins light up, spasms, the eyes switch on and the body gets up.",
      cost: "\u2264 30 particles",
      costNote: "emissive in the shader",
      when: "End of infection of a player or NPC: reanimates in 2 to 6 min as Fresh (70% Slow, 30% Runner).",
      look: "Green pulses through the skin (emissive in the shader, not particles), spasms in the arms and head, the eyes light up from the inside out and the body stands. Breath as steam on the first shriek.",
      budget: "Only animated emissive and 30 particles. It is rare and important, so it may be expensive.",
      network: 'The server sends "reanimated". For the friend who sees a teammate get up, it is the strongest moment of co-op.'
    },
    muzzle_flash: {
      name: "Muzzle flash",
      short: "Core, petals and smoke scaled by weapon. The Barrett raises dust.",
      cost: "\u2264 60 particles",
      costNote: "1 light \xB7 50 ms",
      paramLabel: "Weapon",
      when: "Every shot. In first person it uses the weapon model; from afar it is only the core sprite.",
      look: "Three layers: a white-yellow core of 1 frame, petals along the barrel and grey smoke that stays 1 to 2 s. The 12-gauge has a wide flash and thick smoke. The Barrett vents two side jets through the muzzle brake and raises a ring of dust from the ground. The light illuminates the room for 50 ms (request from the map brief).",
      budget: "Up to 60 particles and 1 light per shot. An AK burst uses the same light in a loop. A pistol has no light beyond 15 m.",
      network: "Cosmetic. It comes from the shot event the server already sends (weapon, origin, direction)."
    },
    impact: {
      name: "Impact by material",
      short: "Concrete, metal, wood, glass, flesh and water: each with its own response.",
      cost: "\u2264 40 particles",
      costNote: "1 hole",
      paramLabel: "Material",
      when: "Every bullet that hits something. The material comes from the mesh surface tag.",
      look: "Concrete: pale dust in a cone and grey chips. Metal: a shower of bouncing sparks, no dust, with a short light. Wood: thin splinters and brown dust. Glass: glint, shards and a crack. Flesh: blood by age. Water: a crown of drops and two rings.",
      budget: "14 dust + 6 chips + up to 18 sparks + 1 hole. At 40 m only the dust remains.",
      network: "12-byte impact event with the material in 4 bits."
    },
    penetration: {
      name: "Bullet through the horde",
      short: "Barrett tracer passing through 5 zombies, in 10x slow motion.",
      cost: "\u2264 250 particles",
      costNote: "aggregate event",
      when: "Weapon with penetration: the AK goes through 2, the Remington 700 through 3, the Barrett through 6 and cars.",
      look: "A tracer with a hot-air trail, blood exiting each body in the order the bullet passes (each in the colour of its age), bodies falling one after another and a final impact on the concrete.",
      budget: "All hits of a shot go in a single aggregate event with the list of points. 5 bodies = 5 exits + 5 pools.",
      network: "The server sends the shot and the ordered list of hits."
    },
    casings_and_magazine: {
      name: "Casings and magazine",
      short: "Brass that bounces and stays on the ground, an empty magazine falling, smoke from the hot barrel.",
      cost: "200/player",
      costNote: "physics 1.5 s",
      when: "Every shot of a semi-automatic weapon, every reload, and the pump of the 12-gauge or the rifle bolt.",
      look: "The casing leaves the ejection port spinning, bounces on the asphalt two or three times and stays. The empty magazine drops on reload. After a burst, thin smoke rises from the hot barrel for 2 s.",
      budget: "Physics only for 1.5 s, then it becomes a static instance. Cap of 200 per player, the oldest goes first.",
      network: "Cosmetic, each client generates its own. Ground position is not synchronised."
    },
    molotov: {
      name: "Molotov cocktail",
      short: "A lit wick in the arc, glass breaking and a pool of fire that spreads.",
      cost: "\u2264 300 particles",
      costNote: "2 lights \xB7 entity",
      when: "A molotov hitting the ground or a zombie.",
      look: "A bottle in an arc with the wick giving off flame and smoke. On impact, green shards and a splash of fire that opens from 0.5 m to 2.2 m in 0.8 s. Low flames, embers, dark smoke and a flickering light for 6 s, then embers and a burn mark.",
      budget: "Area fire with up to 300 particles and 1 fire light. Burning zombies use a small emitter attached to the body (40 particles) and only the 8 closest.",
      network: "Fire is a server entity: area, damage per second, time. The client draws from it."
    },
    grenade: {
      name: "Fragmentation grenade",
      short: "A bounce on the asphalt, flash, shock wave, shrapnel and a ring of dust.",
      cost: "\u2264 400 particles",
      costNote: "aggregate event",
      when: "A grenade exploding (1.8 s fuse after the throw).",
      look: "The grenade bounces twice. A layered explosion: a white flash that paints the screen, a short fireball, a shock ring on the ground and another facing the camera, bright shrapnel that bounces, a ring of low dust, grey smoke that rises and a burn mark. Zombies in the radius fall outwards.",
      budget: "Up to 400 particles, 1 strong light of 0.5 s, 16 debris, 1 mark. The 40 zombies hit go in a single aggregate event.",
      network: "The server sends the explosion and the list of those hit. Visual is local."
    },
    explosive_barrel: {
      name: "Explosive barrel",
      short: "A mushroom of fire, the lid flying, petrol burning on the ground and a column of smoke.",
      cost: "\u2264 450 particles",
      costNote: "2 lights \xB7 fire entity",
      when: "A red barrel with damage above the threshold, a shot or fire touching it.",
      look: "Everything the grenade does, plus: a fireball that rises into a mushroom, the lid and red pieces flying high, three pools of petrol burning for 5 s and a black smoke column that serves as a landmark from afar.",
      budget: "Peak of 450 particles. The smoke column stays visible beyond 80 m with 6 large sprites.",
      network: "Explosion + a fire entity in the pools."
    },
    shopfront_glass: {
      name: "Shop window bursting",
      short: "Two cracks, then the whole pane comes down in shards that stay on the pavement.",
      cost: "\u2264 80 debris",
      costNote: "1 crack",
      when: "Glass with accumulated damage (shot, blow, horde pushing). A 20 m noise that draws the horde.",
      look: "The first blows open star cracks in the glass texture. At the burst the pane vanishes and becomes 60 to 80 shards that fall spinning, glinting in the light, and stay on the pavement. A veil of fine glass dust in front.",
      budget: "Shards with physics count toward the cap of 300 and become static in 2 s. 3 crack stages in a single mask.",
      network: "The server sends the glass state (0 to 3). Shards are local."
    },
    door_stages: {
      name: "Door giving way in 3 stages",
      short: "Blows shake dust from the frame, a plank cracks and the door falls.",
      cost: "\u2264 120 particles",
      costNote: "3 stages",
      when: "The horde hitting a door or barricade (the Brute does 3x damage). Stages: 66%, 33%, 0% health.",
      look: "Each blow shakes the door and loosens dust from the frame and splinters. At stage 2 the middle plank cracks and falls. At 3 the door topples and raises a cloud of low dust, and the zombie comes out of the dark.",
      budget: "Dust: 12 particles per blow. Fall: 40 of dust and 6 debris. Blows beyond 15 m have no particles, only sound.",
      network: "The server sends the door health. The visual stage comes from the value."
    },
    building_collapse: {
      name: "Collapse",
      short: "Dust trickling from the awning, blocks falling and a cloud of dust rolling down the street.",
      cost: "\u2264 350 particles",
      costNote: "26 debris",
      when: "A structure that loses its health: explosion, vehicle impact, a big horde pushing (destruction of the map buildings).",
      look: "Before: fine dust trickling and pebbles falling for 1 s, as a warning. Then: large and small blocks fall, the camera shakes and a cloud of grey-beige dust rolls along the ground and hangs in the air for 5 s, hiding zombies.",
      budget: "26 debris (6 large), 70 dust sprites at half resolution. A rare event, it fits the budget.",
      network: "The server sends the collapse and the dust area, which blocks zombie sight for 4 s."
    },
    block_wall: {
      name: "Wall brought down with holes",
      short: "A burst leaves holes and chips; the wall falls in blocks and the holes stay on them.",
      cost: "\u2264 300 particles",
      costNote: "30 blocks \xB7 attached holes",
      when: "A concrete wall, low wall or barricade that loses health from shots, explosion, the Brute or a car (map and arsenal destruction).",
      look: "Each bullet opens a dark hole with a chipped rim, giving off dust and pebbles. When the wall gives way it splits into blocks that topple with physics and a cloud of dust rolls along the ground. The bullet holes are attached to the blocks: they stay on the fallen pieces, turned with them, and do not vanish when the wall breaks.",
      budget: "Holes are decals that are children of the piece (not of the world), up to 12 per block and 128 in total. Blocks count toward the cap of 300 debris and become static at rest. Dust: 60 sprites at half resolution.",
      network: "The server sends the wall health and the list of holes (2-byte local position per hole). Whoever joins later sees the same holes on the same pieces. The blocks fall using a common seed."
    },
    metal_door: {
      name: "Metal door denting",
      short: "Each blow sinks the plate, flakes the paint and throws sparks; the hinge bursts.",
      cost: "\u2264 160 particles",
      costNote: "deformable mesh",
      when: "A door, gate or steel plate taking a zombie blow (Brute 3x), a 12-gauge shot or a car hit.",
      look: "The plate sinks where it is hit (a deformed mesh, not a model swap), with 3 visible levels. Each blow gives off sparks, flakes of green paint and rust dust. When the health runs out the top hinge bursts in sparks, the door topples and scrapes on the ground giving off more sparks.",
      budget: "Per-vertex deformation only at the moment of the blow (CPU, 400 vertices). Per blow: 8 sparks, 5 flakes, 6 of rust. Fall: 30 sparks and 40 of dust.",
      network: "The server keeps 3 bits of dent per door zone (9 zones). Whoever joins later sees the same dented door."
    },
    iron_railing: {
      name: "Iron railing bending",
      short: "The horde pushes, the bars bow, the weld pops in a spark and the railing falls.",
      cost: "\u2264 200 particles",
      costNote: "3 deformable bars",
      when: "A railing, iron gate, handrail or chain-link fence with zombies pushing (horde pressure) or a car hitting it.",
      look: "The bars bow gradually at the point of pressure and the vertical ones tilt with them. Rust falls in a thread during the strain. At two moments the weld pops with a crackle of sparks. At the end the middle post gives and the railing topples, leaving the bent iron on the ground.",
      budget: "Curvature worked out only when the pressure changes, up to 180 vertices. Rust: 10 per second during the strain. Weld pop: 20 sparks.",
      network: "The server sends the pressure (0 to 1) and when it gives. The curve comes from the value, the same on all clients."
    },
    wooden_fence: {
      name: "Wooden fence breaking",
      short: "Planks snap one by one, chips and dust, and the section topples as the horde passes.",
      cost: "\u2264 150 particles",
      costNote: "12 planks",
      when: "A fence, yard gate or plank barricade taking a shot, blow or horde pressure.",
      look: "Each plank snaps at a random point: the stump stays on the rail and the top piece flies off with chips and wood dust. The zombie appears through the gap. At the end the rail cracks and the whole section topples forward.",
      budget: "Each plank is a piece: breaking swaps it for a stump + a piece with physics. Per break: 6 chips, 8 of dust. Topple: 35 of dust.",
      network: "The server sends which planks broke (12 bits) and when the section falls."
    },
    hit_point_breakage: {
      name: "Breakage by the point hit",
      short: "A shot to the leg, a machete on the corner, a bat on the top and a 12-gauge up close: each weapon breaks the part it hit.",
      cost: "\u2264 120 particles",
      costNote: "parts with their own health",
      when: "Any destructible item. The damage goes to the part that was hit, not to the whole item.",
      look: "A 9 mm shot to the front leg: the lower part of the leg breaks off and the table tips toward that corner. A machete on the corner of the top: the corner comes off whole in a straight cut, with chips in a line. A bat on the other corner: the top cracks and falls apart in pieces with dust. A 12-gauge up close on what is left: 9 grouped holes that stay in the wood.",
      budget: "Each part has health and material. A common item: 4 to 12 parts. Particles only from the part hit, by its material.",
      network: "The server sends which part lost health and how much. A loose part simulates on the client; the final position is sent once."
    },
    pressure_cylinders: {
      name: "Extinguisher and oxygen cylinder",
      short: "A shot to the extinguisher makes a white cloud and a spin; on oxygen the valve breaks and the cylinder becomes a rocket.",
      cost: "\u2264 250 particles",
      costNote: "cloud entity",
      paramLabel: "Cylinder",
      when: "A shot, a strong blow or fire on an extinguisher, oxygen cylinder or welding cylinder (extinguisher and oxygen_cylinder keys of the map catalogue).",
      look: "Extinguisher: the hole gives off a jet of white powder, the extinguisher falls, spins on the ground pushed by the jet and fills a 5 m area with a cloud that blocks sight for 6 s. Oxygen: the valve breaks with a crack, the jet becomes propulsion, the cylinder shoots along the ground scraping and throwing sparks, bounces and stops against a wall. With fire nearby, the oxygen blows up like the barrel.",
      budget: "Jet: 60 particles per second for 3 s. Extinguisher cloud: up to 40 large sprites. Scraping sparks like the car.",
      network: "The extinguisher cloud is a server entity (blocks zombie and player sight). The cylinder trajectory uses a common seed and the server corrects the final position."
    },
    building_fire: {
      name: "Building on fire",
      short: "Fire coming out of the windows, licking the facade, embers and smoke with the wind.",
      cost: "\u2264 600 particles",
      costNote: "2 lights \xB7 reference",
      when: "A building fire (molotov, explosion, vehicle). It lasts minutes and spreads to the neighbour.",
      look: "Windows lit orange that flicker, tongues of fire coming out of the top of each window and climbing the facade, embers carried by the wind and a thick slanted column of smoke. The light paints the street.",
      budget: "Up to 600 particles per building and 2 fire lights. Beyond 80 m only the smoke column and the glow of the windows remain, which become a landmark.",
      network: "A fire entity on the server per building, with a spread state."
    },
    rain_and_puddles: {
      name: "Rain, splashes and puddles",
      short: "Drops with wind, splashes and rings only near the camera, lightning in the storm.",
      cost: "\u2264 4,000 drops",
      costNote: "splash up to 12 m",
      paramLabel: "Intensity",
      when: "The weather of the world. Rain raises the background noise and masks footsteps (it can be used for stealth).",
      look: "A fine drizzle, almost vertical. Rain with splashes on the asphalt and rings in the puddles, which are dark and mirror-like. A storm with drops slanted by the wind, sheets of water passing and a double flash of lightning that lights the scene for 0.2 s and reveals the horde.",
      budget: "Up to 4,000 drops tied to the camera in a 30 m box. Splashes and rings only within 12 m and only on what the camera sees.",
      network: "The server sends the weather and the lightning seed, so everyone sees the same flash."
    },
    fog_and_ash: {
      name: "Fog and ash",
      short: "Low layered mist, ash falling and the lamp post with its cone of light.",
      cost: "\u2264 120 sprites",
      costNote: "1 cone of light",
      when: "Before dawn, near the river and in burnt zones (ash). It cuts the sight of the zombies and of the player.",
      look: "The engine fog plus a layer of low mist that moves slowly, fine ash falling in a spiral and the beam of the lamp posts in view. Zombie silhouettes show before their details.",
      budget: "Up to 60 large mist sprites (half resolution) and 60 of ash. The lamp cone is an additive mesh, not real volumetric light.",
      network: "The weather comes from the server. The density is local, by zone."
    },
    scraping_sparks: {
      name: "Scraping sparks",
      short: "A bumper dragging on the asphalt: a river of bouncing sparks and a mark on the ground.",
      cost: "\u2264 200 sparks/s",
      costNote: "1 light",
      when: "A car part in contact with the ground or a wall (a fallen bumper, a rim without a tyre, a flipped car sliding).",
      look: "A jet of sparks behind the movement, bouncing on the asphalt and dying from white to orange. A glow and a short light at the contact point. A dark scratched mark on the ground.",
      budget: "Up to 200 sparks per second, 1 light. Beyond 40 m it is only the glow of the point.",
      network: "Cosmetic, from the part state and speed that are already replicated."
    },
    engine_smoke: {
      name: "Engine smoke",
      short: "White steam, grey smoke, then black with fire, depending on condition.",
      cost: "\u2264 120 particles",
      costNote: "continuous",
      paramLabel: "Condition",
      when: "Whenever the engine is on or hot, from the part condition (0 to 100) in the fleet brief.",
      look: "100: exhaust only. 60: a thread of white steam from the bonnet. 30: steady grey smoke and the odd spark. 10: thick black smoke, flames at the grille and fire light, a warning that it will explode.",
      budget: "Continuous, so cheap: up to 40 particles per second and 1 light only in the critical state.",
      network: "Comes from the engine condition, which is already replicated."
    },
    fuel_leak: {
      name: "Tank leak and fire",
      short: "Dripping petrol, a pool, a spark and the fire running to the tank.",
      cost: "\u2264 400 particles",
      costNote: "fire entity",
      when: "A tank punctured by a shot or a crash. A spark, a shot or nearby fire lights the pool.",
      look: "Drops of petrol with an oily sheen forming a growing pool. A shot on the metal throws a spark, the fire lights on the pool, runs to the car and, if nobody puts it out, the car explodes.",
      budget: "Drops: 12 per second. Pool fire like the molotov. The final explosion is the next effect.",
      network: "The pool and the fire are server entities (they can burn zombies and players)."
    },
    car_explosion: {
      name: "Car explosion",
      short: "A fireball, the car jumping, the bonnet and doors flying, the shell burning.",
      cost: "\u2264 600 particles",
      costNote: "rare event",
      when: "A tank on fire for more than 4 s, or damage above the threshold on a car with fuel.",
      look: "A large explosion (grenade scale 1.8), the car jumps and lands crooked, the bonnet, doors and a wheel fly off, the glass bursts into shards. The bodywork goes black and the shell burns with black smoke for minutes.",
      budget: "Peak of 600 particles and 34 debris. It is a rare event and may go over the per-event cap, never the global cap.",
      network: "Explosion on the server. The car becomes a wreck (another prefab) for everyone."
    },
    windshield: {
      name: "Windshield: blood and cracks",
      short: "View from inside the car: blows, cracks in 4 stages and a bloody hand.",
      cost: "0 particles",
      costNote: "4-stage mask",
      when: "A zombie hitting the windshield or a side window (fleet brief: the glass takes 8 blows).",
      look: "Each blow shakes the camera and adds a star crack. Stages 2 and 4 leave a blood stain with a handprint running down. At stage 4 the glass is white with cracks and the next blow breaks it.",
      budget: "Texture only: a crack mask with 4 stages and a blood decal on the glass. Glass dust: 6 particles per blow.",
      network: "The server sends the glass health. Blood on the glass is local."
    },
    headlights_in_rain: {
      name: "Headlights in the rain",
      short: "A visible beam, drops lit inside the cone and the horde walking into the light.",
      cost: "\u2264 600 lit drops",
      costNote: "2 spots, no shadow",
      when: "Headlights on at night, with rain or fog.",
      look: "Two cones of light in the air, rain drops that shine only inside the beam and zombie silhouettes that light up when they enter the light. Outside the cone the rain almost disappears.",
      budget: "2 spotlights without shadow, 2 additive cones and up to 600 extra drops only inside the cone. Headlights of cars beyond 40 m stay as a cone only, with no real light.",
      network: "The state of the headlights is already replicated with the car."
    },
    damage_and_bite: {
      name: "Damage and bite",
      short: "A red edge on the side of the blow, blood on the lens and the pulse of the bite.",
      cost: "post-process",
      costNote: "local only",
      when: "The player takes a blow (with direction) or a bite (100% infection, characters rule).",
      look: "Blow: a red edge on the side it came from, a short shake and splashes on the lens. Bite: a red flash over the whole screen, the colour drains for 2 s, a heartbeat pulsing in a dark tunnel and big blood on the lens that runs down.",
      budget: "A post-process effect and one lens layer. No particles in the world besides the normal blood.",
      network: "Only on the screen of whoever was hit. The others see the blood in the world."
    },
    infection_phases: {
      name: "Infection phases",
      short: "Malaise, fever with a cold edge, delirium with ghosts and the end.",
      cost: "post-process",
      costNote: "local only",
      paramLabel: "Phase",
      when: "Phases from the characters brief: 2\u201312 h malaise, 12\u201330 h fever, 30\u201348 h delirium, 48 h death.",
      look: "Malaise: slightly washed colour and a slowly breathing vignette. Fever: a bluish cold edge only for the infected, waves of blur, a cough that shakes the camera. Delirium: colour aberration, an oscillating hue and fake zombies flickering in the fog. 48 h: almost no colour, a green tone, a dark tunnel and a heartbeat.",
      budget: "Post-process only. The delirium ghosts are 3 zombie instances without collision, only on the infected client.",
      network: 'Never goes over the network. The other player notices only the cough and the breathing (see "Cough and breath").'
    },
    panic: {
      name: "Panic",
      short: "The aim shakes, the tunnel closes as the horde arrives and the heart speeds up.",
      cost: "post-process",
      costNote: "local only",
      when: "The characters' panic meter (rises with visible zombies, runners and a dead companion). Effects above 60 and above 90.",
      look: "A fine, constant tremor in the camera (the aim shakes), a dark vignette that closes as the nearest zombie arrives and pulses with the heartbeat, which speeds up from 70 to 150 bpm. Colour loses strength.",
      budget: "Post-process and camera noise only.",
      network: "Local. Others' panic shows in their aim and in the scream (sound)."
    },
    bloater_blindness: {
      name: "Bloater blindness",
      short: "Green gas in the face: a blurred screen for 5 s and mucus on the lens.",
      cost: "post + 30 particles",
      costNote: "server entity",
      when: "A player inside the Bloater cloud (radius 4 m) when it spawns.",
      look: "A green cloud bursts between the zombie and the camera, the screen goes green and blurred and clears in 5 s, with drops of green mucus on the lens that run down. A cough shakes the camera twice.",
      budget: "Post-process + 30 gas sprites near the camera, with a fade so particles do not cover the whole screen.",
      network: "The blindness comes from the server entity; the visual is local."
    },
    campfire: {
      name: "Campsite fire",
      short: "A low flame, embers spiralling up and a flickering warm light.",
      cost: "\u2264 120 particles",
      costNote: "1 fire light",
      when: "A campfire lit by the group or by NPCs. It warms, lights and draws zombies from afar (light).",
      look: "Small low flames, embers that rise turning and fade, thin smoke and a warm light that flickers and paints the survivor.",
      budget: "120 particles and 1 fire light. Several campfires of the camp share the same light if they are closer than 6 m.",
      network: "A replicated scene object (lit or out). Visual is local."
    },
    cough_and_breath: {
      name: "Cough, breath and flashlight",
      short: "Breath vapour in the cold, the fever cough visible to others and the flashlight beam.",
      cost: "\u2264 40 particles",
      costNote: "1 spot with shadow",
      when: "A cold night: breath always. Infection fever: a cough every few seconds, audible at 10 m.",
      look: "A short puff of vapour every 2.4 s. On a cough, three quick bigger puffs and the body jolts. The flashlight shows the beam in the fog and is the only light with a shadow.",
      budget: "Vapour: 8 particles per puff, only closer than 15 m. Flashlight: 1 spot with a shadow per player, only the local player's casts a shadow.",
      network: "The cough is the social signal of the infection: the server sends the cough event (without saying it is infection) and the others see the vapour and hear it."
    }
  };
  var ptBR = {
    blood_hit: {
      name: "Sangue por idade da infec\xE7\xE3o",
      short: "N\xE9voa na entrada, jato na sa\xEDda, po\xE7a que cresce. A idade muda cor e quantidade.",
      cost: "\u2264 70 part.",
      costNote: "1 po\xE7a \xB7 6 respingos",
      paramLabel: "Idade",
      when: "Cada acerto de bala ou golpe em zumbi. O valor de sangue vem da idade do besti\xE1rio: 1,0 \xB7 0,7 \xB7 0,35 \xB7 0,1.",
      look: "Fresco espirra vermelho vivo e pinga. Recente sai bord\xF4. Antigo sai marrom e pouco. Decr\xE9pito n\xE3o sangra: solta p\xF3 preto e lascas secas. A po\xE7a cresce por 2 a 4 s e escurece em 60 s.",
      budget: "At\xE9 70 part\xEDculas por acerto (Fresco), 1 po\xE7a e at\xE9 6 respingos no ch\xE3o. Gotas que caem viram decalque.",
      network: "Cosm\xE9tico. Vai no evento de impacto com 2 bits de idade e a semente."
    },
    headshot: {
      name: "Headshot",
      short: "A cabe\xE7a estoura, os olhos apagam no mesmo quadro e o corpo cai.",
      cost: "\u2264 70 part.",
      costNote: "8 detritos \xB7 1 po\xE7a",
      when: "Acerto na cabe\xE7a que mata (regra do besti\xE1rio: cabe\xE7a mata na hora).",
      look: "N\xE9voa vermelha em volta da cabe\xE7a, jato de gotas para tr\xE1s, 6 a 8 peda\xE7os de osso e pele, troca pela malha de pesco\xE7o estourado. O brilho dos olhos apaga no mesmo quadro, que \xE9 o sinal mais leg\xEDvel de longe.",
      budget: "20 de n\xE9voa + 35 gotas + 8 detritos + 1 po\xE7a. Na horda, s\xF3 os 12 mais pr\xF3ximos ganham detritos.",
      network: "Cosm\xE9tico. O servidor j\xE1 manda \u201Cmorte por cabe\xE7a\u201D."
    },
    dismember: {
      name: "Desmembramento",
      short: "O bra\xE7o sai inteiro com f\xEDsica e o ombro jorra por meio segundo.",
      cost: "\u2264 60 part.",
      costNote: "1 membro \xB7 4 respingos",
      when: "Dano no membro acima do limite (multiplicadores por regi\xE3o do besti\xE1rio) ou golpe de machado.",
      look: "O membro vira pe\xE7a solta com f\xEDsica e quica. Jato curto do ombro em pulsos, gotas que formam um rastro at\xE9 a po\xE7a. O zumbi cambaleia mas continua andando.",
      budget: "1 membro com f\xEDsica (conta no teto de 300), jato de at\xE9 60 gotas em 0,7 s.",
      network: "O servidor manda qual membro saiu. A pe\xE7a \xE9 local; cada cliente simula a sua."
    },
    bloater_cloud: {
      name: "Nuvem do Inchado",
      short: "Barriga pulsa por 0,5 s, estoura e deixa 4 m de g\xE1s por 8 s.",
      cost: "\u2264 180 part.",
      costNote: "entidade no servidor",
      when: "Morte do Inchado, por qualquer causa.",
      look: "Aviso de 0,5 s com a barriga inchando, estouro com peda\xE7os e jato esverdeado, e uma nuvem baixa verde-musgo que ondula no ch\xE3o por 8 s. Brilhos verdes soltos dentro da nuvem marcam a \xE1rea.",
      budget: "40 sprites grandes no estouro e at\xE9 60 vivos na nuvem, em meia resolu\xE7\xE3o. Fade perto da c\xE2mera para n\xE3o pintar a tela inteira.",
      network: "Entidade no servidor (raio 4 m, 8 s): cega por 5 s, dobra o rastro de cheiro e faz tossir. O cliente s\xF3 desenha."
    },
    screamer_shriek: {
      name: "Grito do Gritador",
      short: "Preparo de 1,5 s com vapor, onda no ch\xE3o e os olhos da horda acendem.",
      cost: "\u2264 150 part.",
      costNote: "3 an\xE9is \xB7 aberra\xE7\xE3o",
      when: "O Gritador avista o jogador e come\xE7a o grito (preparo de 1,5 s, chama todos num raio de 150 m).",
      look: "Cabe\xE7a para tr\xE1s e vapor saindo da boca durante o preparo. No grito, tr\xEAs an\xE9is de press\xE3o no ch\xE3o, poeira levantada no raio, aberra\xE7\xE3o crom\xE1tica curta na tela de quem est\xE1 perto e os olhos dos zumbis pr\xF3ximos piscam forte quando escutam.",
      budget: "3 an\xE9is, at\xE9 150 part\xEDculas de poeira. A aberra\xE7\xE3o na tela \xE9 um efeito de p\xF3s de 0,4 s.",
      network: "O servidor manda \u201Cgrito em X\u201D. O efeito de tela depende da dist\xE2ncia local."
    },
    eyes_in_fog: {
      name: "Olhos na neblina",
      short: "Brilho dos olhos que fura a neblina; os corredores deixam rastro vermelho.",
      cost: "2 sprites/zumbi",
      costNote: "0 luzes",
      when: "Sempre, em todo zumbi. \xC9 o sistema de leitura do besti\xE1rio: cor do olho diz a categoria.",
      look: "Dois pontos emissivos com bloom que ignoram a neblina. O corpo some na n\xE9voa a 25 m, os olhos continuam leg\xEDveis a 60 m. Corredores deixam um rastro curto da cor do olho quando correm.",
      budget: "2 sprites por zumbi no mesmo lote instanciado do corpo. Rastro s\xF3 para corredores a menos de 30 m. Nenhuma luz real.",
      network: "Nada vai pela rede: sai da categoria do zumbi."
    },
    corpse_decay: {
      name: "Corpo: escurecer e dissolver",
      short: "15 minutos em 8 segundos: queda, escurece, moscas e vira p\xF3.",
      cost: "\u2264 40 part.",
      costNote: "pool de 400 corpos",
      when: "Morte do zumbi. Linha do tempo do besti\xE1rio: ragdoll 3 s, malha congelada, escurece, dissolve entre 14 e 15 min.",
      look: "A pele perde a cor at\xE9 ficar quase preta, a po\xE7a seca para marrom, aparecem moscas a partir do minuto 5 e no \xFAltimo minuto o corpo afunda e solta p\xF3 escuro.",
      budget: "Moscas: 6 part\xEDculas por corpo, s\xF3 a menos de 10 m. P\xF3: 40 part\xEDculas uma vez. O corpo usa o shader de dissolve, sem part\xEDcula extra.",
      network: "O servidor manda a hora da morte; cada cliente calcula o estado."
    },
    reanimation: {
      name: "Reanima\xE7\xE3o",
      short: "Veias acendem, espasmos, os olhos ligam e o corpo levanta.",
      cost: "\u2264 30 part.",
      costNote: "emissivo no shader",
      when: "Fim da infec\xE7\xE3o de jogador ou NPC: reanima em 2 a 6 min como Fresco (70% Lento, 30% Corredor).",
      look: "Pulsos verdes pela pele (emissivo no shader, n\xE3o part\xEDcula), espasmos nos bra\xE7os e na cabe\xE7a, os olhos acendem de dentro para fora e o corpo se levanta. Respira\xE7\xE3o em vapor no primeiro grito.",
      budget: "S\xF3 emissivo animado e 30 part\xEDculas. \xC9 raro e importante, ent\xE3o pode ser caro.",
      network: "O servidor manda \u201Creanimou\u201D. Para o amigo que v\xEA o colega levantar, \xE9 o momento mais forte do coop."
    },
    muzzle_flash: {
      name: "Clar\xE3o de disparo",
      short: "N\xFAcleo, p\xE9talas e fuma\xE7a com escala por arma. A Barrett levanta poeira.",
      cost: "\u2264 60 part.",
      costNote: "1 luz \xB7 50 ms",
      paramLabel: "Arma",
      when: "Cada disparo. Em primeira pessoa usa o modelo da arma; de longe vira s\xF3 o sprite do n\xFAcleo.",
      look: "Tr\xEAs camadas: n\xFAcleo branco-amarelo de 1 quadro, p\xE9talas na dire\xE7\xE3o do cano e fuma\xE7a cinza que fica 1 a 2 s. A 12 tem clar\xE3o largo e fuma\xE7a grossa. A Barrett solta dois jatos laterais pelo freio de boca e levanta um anel de poeira do ch\xE3o. A luz ilumina o c\xF4modo por 50 ms (pedido do brief do mapa).",
      budget: "At\xE9 60 part\xEDculas e 1 luz por tiro. Rajada de AK usa a mesma luz em loop. Pistola sem luz a mais de 15 m.",
      network: "Cosm\xE9tico. Sai do evento de tiro que o servidor j\xE1 manda (arma, origem, dire\xE7\xE3o)."
    },
    impact: {
      name: "Impacto por material",
      short: "Concreto, metal, madeira, vidro, carne e \xE1gua: cada um com sua resposta.",
      cost: "\u2264 40 part.",
      costNote: "1 furo",
      paramLabel: "Material",
      when: "Toda bala que acerta algo. O material vem da tag de superf\xEDcie da malha.",
      look: "Concreto: p\xF3 claro em cone e lascas cinza. Metal: chuva de fa\xEDscas que quicam, sem p\xF3, com luz curta. Madeira: lascas finas e p\xF3 marrom. Vidro: brilho, cacos e rachadura. Carne: sangue pela idade. \xC1gua: coroa de gotas e dois an\xE9is.",
      budget: "14 de p\xF3 + 6 lascas + at\xE9 18 fa\xEDscas + 1 furo. A 40 m sobra s\xF3 o p\xF3.",
      network: "Evento de impacto de 12 bytes com material em 4 bits."
    },
    penetration: {
      name: "Bala que atravessa a horda",
      short: "Tra\xE7ante da Barrett passando por 5 zumbis, em c\xE2mera lenta 10\xD7.",
      cost: "\u2264 250 part.",
      costNote: "evento agregado",
      when: "Arma com penetra\xE7\xE3o: AK atravessa 2, Remington 700 atravessa 3, Barrett atravessa 6 e carros.",
      look: "Tra\xE7ante com rastro de ar quente, sa\xEDda de sangue em cada corpo na ordem em que a bala passa (cada um com a cor da sua idade), corpos caindo um atr\xE1s do outro e impacto final no concreto.",
      budget: "Todos os acertos de um tiro saem num \xFAnico evento agregado com a lista de pontos. 5 corpos = 5 sa\xEDdas + 5 po\xE7as.",
      network: "O servidor manda o tiro e a lista ordenada de acertos."
    },
    casings_and_magazine: {
      name: "C\xE1psulas e carregador",
      short: "Lat\xE3o que quica e fica no ch\xE3o, carregador vazio caindo, fuma\xE7a do cano quente.",
      cost: "200/jogador",
      costNote: "f\xEDsica 1,5 s",
      when: "Cada disparo de arma semiautom\xE1tica, recarga, e bombeada da 12 ou ferrolho do rifle.",
      look: "C\xE1psula sai pela janela de eje\xE7\xE3o girando, quica no asfalto duas ou tr\xEAs vezes e fica. O carregador vazio cai na recarga. Depois da rajada, fuma\xE7a fina sobe do cano quente por 2 s.",
      budget: "F\xEDsica s\xF3 por 1,5 s, depois vira inst\xE2ncia est\xE1tica. Teto de 200 por jogador, o mais antigo some primeiro.",
      network: "Cosm\xE9tico, cada cliente gera as suas. N\xE3o sincroniza posi\xE7\xE3o no ch\xE3o."
    },
    molotov: {
      name: "Coquetel molotov",
      short: "Pavio aceso no arco, vidro quebrando e po\xE7a de fogo que espalha.",
      cost: "\u2264 300 part.",
      costNote: "2 luzes \xB7 entidade",
      when: "Molotov atingindo o ch\xE3o ou um zumbi.",
      look: "Garrafa em arco com pavio soltando chama e fuma\xE7a. Ao bater, cacos verdes e um respingo de fogo que abre de 0,5 m para 2,2 m em 0,8 s. Chamas baixas, brasas, fuma\xE7a escura e luz tremendo por 6 s, depois brasa e mancha queimada.",
      budget: "Fogo de \xE1rea com at\xE9 300 part\xEDculas e 1 luz de fogo. Zumbis em chamas usam um emissor pequeno preso ao corpo (40 part\xEDculas) e s\xF3 os 8 mais pr\xF3ximos.",
      network: "Fogo \xE9 entidade no servidor: \xE1rea, dano por segundo, tempo. O cliente desenha a partir dela."
    },
    grenade: {
      name: "Granada de fragmenta\xE7\xE3o",
      short: "Quique no asfalto, clar\xE3o, onda de choque, estilha\xE7os e anel de poeira.",
      cost: "\u2264 400 part.",
      costNote: "evento agregado",
      when: "Granada explodindo (pavio de 1,8 s ap\xF3s o arremesso).",
      look: "Granada quica duas vezes. Explos\xE3o em camadas: clar\xE3o branco que pinta a tela, bola de fogo curta, anel de choque no ch\xE3o e outro de frente para a c\xE2mera, estilha\xE7os brilhantes que quicam, anel de poeira rasteira, fuma\xE7a cinza que sobe e marca queimada. Zumbis no raio caem para fora.",
      budget: "At\xE9 400 part\xEDculas, 1 luz forte de 0,5 s, 16 detritos, 1 marca. Os 40 zumbis atingidos entram num \xFAnico evento agregado.",
      network: "O servidor manda a explos\xE3o e a lista de atingidos. Visual local."
    },
    explosive_barrel: {
      name: "Barril explosivo",
      short: "Cogumelo de fogo, tampa voando, gasolina queimando no ch\xE3o e coluna de fuma\xE7a.",
      cost: "\u2264 450 part.",
      costNote: "2 luzes \xB7 entidade de fogo",
      when: "Barril vermelho com dano acima do limite, tiro ou fogo encostado.",
      look: "Tudo da granada, mais: bola de fogo que sobe em cogumelo, tampa e peda\xE7os vermelhos voando alto, tr\xEAs po\xE7as de gasolina queimando por 5 s e coluna de fuma\xE7a preta que serve de refer\xEAncia de longe.",
      budget: "Pico de 450 part\xEDculas. A coluna de fuma\xE7a fica vis\xEDvel al\xE9m de 80 m com 6 sprites grandes.",
      network: "Explos\xE3o + entidade de fogo nas po\xE7as."
    },
    shopfront_glass: {
      name: "Vitrine estourando",
      short: "Duas trincas, depois a placa inteira desce em cacos que ficam na cal\xE7ada.",
      cost: "\u2264 80 detritos",
      costNote: "1 rachadura",
      when: "Vidro com dano acumulado (tiro, golpe, horda empurrando). Barulho de 20 m que atrai a horda.",
      look: "Primeiros golpes abrem trincas em estrela na textura do vidro. No estouro a placa some e vira 60 a 80 cacos que caem girando, brilhando na luz, e ficam na cal\xE7ada. Um v\xE9u de p\xF3 de vidro fino na frente.",
      budget: "Cacos com f\xEDsica contam no teto de 300 e viram est\xE1ticos em 2 s. 3 est\xE1gios de rachadura numa m\xE1scara s\xF3.",
      network: "O servidor manda o estado do vidro (0 a 3). Cacos s\xE3o locais."
    },
    door_stages: {
      name: "Porta cedendo em 3 est\xE1gios",
      short: "Pancadas soltam p\xF3 do batente, uma t\xE1bua racha e a porta cai.",
      cost: "\u2264 120 part.",
      costNote: "3 est\xE1gios",
      when: "Horda batendo em porta ou barricada (o Brutamonte faz 3\xD7 dano). Est\xE1gios: 66%, 33%, 0% de vida.",
      look: "Cada pancada sacode a porta e solta p\xF3 do batente e lascas. No est\xE1gio 2 a t\xE1bua do meio racha e cai. No 3 a porta tomba e levanta uma nuvem de poeira rasteira, e o zumbi sai do escuro.",
      budget: "P\xF3: 12 part\xEDculas por pancada. Queda: 40 de poeira e 6 detritos. Pancadas a mais de 15 m sem part\xEDcula, s\xF3 som.",
      network: "O servidor manda a vida da porta. Est\xE1gio visual sai do valor."
    },
    building_collapse: {
      name: "Desabamento",
      short: "P\xF3 escorrendo da marquise, blocos caindo e nuvem de poeira que rola pela rua.",
      cost: "\u2264 350 part.",
      costNote: "26 detritos",
      when: "Estrutura que perde a vida: explos\xE3o, ve\xEDculo batendo, horda grande empurrando (destrui\xE7\xE3o de pr\xE9dios do mapa).",
      look: "Antes: p\xF3 fino escorrendo e pedrinhas caindo por 1 s, como aviso. Depois: blocos grandes e pequenos caem, a c\xE2mera treme e uma nuvem de poeira cinza-bege rola pelo ch\xE3o e fica no ar por 5 s, escondendo zumbis.",
      budget: "26 detritos (6 grandes), 70 sprites de poeira em meia resolu\xE7\xE3o. \xC9 evento raro, cabe no or\xE7amento.",
      network: "O servidor manda o colapso e a \xE1rea de poeira, que bloqueia vis\xE3o de zumbi por 4 s."
    },
    block_wall: {
      name: "Parede derrubada com furos",
      short: "Rajada deixa furos e lascas; a parede cai em blocos e os furos continuam neles.",
      cost: "\u2264 300 part.",
      costNote: "30 blocos \xB7 furos presos",
      when: "Parede, mureta ou barricada de concreto que perde a vida por tiros, explos\xE3o, Brutamonte ou carro (destrui\xE7\xE3o do mapa e do arsenal).",
      look: "Cada bala abre um furo escuro com borda lascada, solta p\xF3 e pedrinhas. Quando a parede cede, ela se parte em blocos que tombam com f\xEDsica e uma nuvem de poeira rola pelo ch\xE3o. Os furos de bala est\xE3o presos aos blocos: ficam nos peda\xE7os ca\xEDdos, girados junto com eles, e n\xE3o somem quando a parede quebra.",
      budget: "Furos s\xE3o decalques filhos do peda\xE7o (n\xE3o do mundo), at\xE9 12 por bloco e 128 no total. Blocos contam no teto de 300 detritos e viram est\xE1ticos em repouso. Poeira: 60 sprites em meia resolu\xE7\xE3o.",
      network: "O servidor manda vida da parede e a lista de furos (posi\xE7\xE3o local de 2 bytes por furo). Quem entra depois v\xEA os mesmos furos nos mesmos peda\xE7os. Queda dos blocos usa semente comum."
    },
    metal_door: {
      name: "Porta de metal amassando",
      short: "Cada pancada afunda a chapa, descasca a tinta e solta fa\xEDsca; a dobradi\xE7a arrebenta.",
      cost: "\u2264 160 part.",
      costNote: "malha deform\xE1vel",
      when: "Porta, port\xE3o ou chapa de a\xE7o levando golpe de zumbi (Brutamonte 3\xD7), tiro de 12 ou batida de carro.",
      look: "A chapa afunda onde apanha (malha deformada, n\xE3o troca de modelo), com 3 n\xEDveis vis\xEDveis. Cada pancada solta fa\xEDsca, lasca de tinta verde e p\xF3 de ferrugem. Quando a vida acaba, a dobradi\xE7a de cima estoura em fa\xEDscas, a porta tomba e raspa no ch\xE3o soltando mais fa\xEDsca.",
      budget: "Deforma\xE7\xE3o por v\xE9rtice s\xF3 na hora do golpe (CPU, 400 v\xE9rtices). Por golpe: 8 fa\xEDscas, 5 lascas, 6 de ferrugem. Queda: 30 fa\xEDscas e 40 de poeira.",
      network: "O servidor guarda 3 bits de amassado por zona da porta (9 zonas). Quem entra depois v\xEA a mesma porta amassada."
    },
    iron_railing: {
      name: "Grade de ferro entortando",
      short: "A horda empurra, as barras envergam, a solda estoura em fa\xEDsca e a grade tomba.",
      cost: "\u2264 200 part.",
      costNote: "3 barras deform\xE1veis",
      when: "Grade, port\xE3o de ferro, corrim\xE3o ou alambrado com zumbis empurrando (press\xE3o da horda) ou carro batendo.",
      look: "As barras envergam aos poucos no ponto de press\xE3o e as verticais inclinam junto. Ferrugem cai em fio durante o esfor\xE7o. Em dois momentos a solda estoura com um estalo de fa\xEDscas. No fim o poste do meio cede e a grade tomba, deixando o ferro torto no ch\xE3o.",
      budget: "Curvatura calculada s\xF3 quando a press\xE3o muda, at\xE9 180 v\xE9rtices. Ferrugem: 10 por segundo durante o esfor\xE7o. Estouro de solda: 20 fa\xEDscas.",
      network: "O servidor manda a press\xE3o (0 a 1) e quando cede. A curva sai do valor, igual em todos os clientes."
    },
    wooden_fence: {
      name: "Cerca de madeira quebrando",
      short: "T\xE1buas partem uma a uma, lascas e p\xF3, e a se\xE7\xE3o tomba com a horda passando.",
      cost: "\u2264 150 part.",
      costNote: "12 t\xE1buas",
      when: "Cerca, port\xE3o de quintal ou barricada de t\xE1buas recebendo tiro, golpe ou press\xE3o da horda.",
      look: "Cada t\xE1bua parte num ponto aleat\xF3rio: o toco fica preso no trilho e o peda\xE7o de cima voa com lascas e p\xF3 de madeira. O zumbi aparece pelo v\xE3o. No fim o trilho racha e a se\xE7\xE3o inteira tomba para frente.",
      budget: "Cada t\xE1bua \xE9 uma pe\xE7a: quebra troca para toco + peda\xE7o com f\xEDsica. Por quebra: 6 lascas, 8 de p\xF3. Tombo: 35 de poeira.",
      network: "O servidor manda quais t\xE1buas quebraram (12 bits) e quando a se\xE7\xE3o cai."
    },
    hit_point_breakage: {
      name: "Quebra pelo ponto atingido",
      short: "Tiro na perna, fac\xE3o na quina, taco no tampo e 12 de perto: cada arma quebra a parte que pegou.",
      cost: "\u2264 120 part.",
      costNote: "pe\xE7as com vida pr\xF3pria",
      when: "Qualquer item destrut\xEDvel. O dano vai para a pe\xE7a que foi atingida, n\xE3o para o item inteiro.",
      look: "Tiro de 9 mm na perna da frente: a parte de baixo da perna parte e a mesa tomba para aquele canto. Fac\xE3o na quina do tampo: a quina sai inteira num corte reto, com lascas em linha. Taco no outro canto: o tampo racha e se desfaz em peda\xE7os com p\xF3. 12 de perto no que sobrou: 9 furos agrupados que ficam na madeira.",
      budget: "Cada pe\xE7a tem vida e material. Item comum: 4 a 12 pe\xE7as. Part\xEDculas s\xF3 da pe\xE7a atingida, pelo material dela.",
      network: "O servidor manda qual pe\xE7a perdeu vida e quanto. Pe\xE7a solta simula no cliente; a posi\xE7\xE3o final \xE9 mandada uma vez."
    },
    pressure_cylinders: {
      name: "Extintor e cilindro de oxig\xEAnio",
      short: "Tiro no extintor faz nuvem branca e giro; no oxig\xEAnio a v\xE1lvula quebra e o cilindro vira foguete.",
      cost: "\u2264 250 part.",
      costNote: "entidade de nuvem",
      paramLabel: "Cilindro",
      when: "Tiro, golpe forte ou fogo em extintor, cilindro de oxig\xEAnio ou de solda (chaves extintor e cilindro_oxigenio do cat\xE1logo do mapa).",
      look: "Extintor: o furo solta um jato de p\xF3 branco, o extintor cai, gira no ch\xE3o empurrado pelo jato e enche uma \xE1rea de 5 m de nuvem que tapa a vis\xE3o por 6 s. Oxig\xEAnio: a v\xE1lvula quebra com estalo, o jato vira propuls\xE3o, o cilindro dispara rente ao ch\xE3o raspando e soltando fa\xEDsca, quica e para numa parede. Com fogo por perto, o oxig\xEAnio estoura como o barril.",
      budget: "Jato: 60 part\xEDculas por segundo por 3 s. Nuvem do extintor: at\xE9 40 sprites grandes. Fa\xEDsca de raspagem como a do carro.",
      network: "Nuvem do extintor \xE9 entidade no servidor (bloqueia vis\xE3o de zumbi e de jogador). A trajet\xF3ria do cilindro usa semente comum e o servidor corrige a posi\xE7\xE3o final."
    },
    building_fire: {
      name: "Pr\xE9dio em chamas",
      short: "Fogo saindo pelas janelas, lambendo a fachada, brasas e fuma\xE7a com vento.",
      cost: "\u2264 600 part.",
      costNote: "2 luzes \xB7 refer\xEAncia",
      when: "Inc\xEAndio de pr\xE9dio (molotov, explos\xE3o, ve\xEDculo). Dura minutos e espalha para o vizinho.",
      look: "Janelas acesas em laranja que tremem, l\xEDnguas de fogo saindo pela parte de cima de cada janela e subindo pela fachada, brasas levadas pelo vento e uma coluna de fuma\xE7a grossa inclinada. A luz pinta a rua.",
      budget: "At\xE9 600 part\xEDculas por pr\xE9dio e 2 luzes de fogo. Al\xE9m de 80 m fica s\xF3 a coluna de fuma\xE7a e o brilho das janelas, que viram ponto de refer\xEAncia.",
      network: "Entidade de fogo no servidor por pr\xE9dio, com estado de espalhar."
    },
    rain_and_puddles: {
      name: "Chuva, respingos e po\xE7as",
      short: "Gotas com vento, respingos e an\xE9is s\xF3 perto da c\xE2mera, rel\xE2mpago no temporal.",
      cost: "\u2264 4.000 gotas",
      costNote: "respingo at\xE9 12 m",
      paramLabel: "Intensidade",
      when: "Clima do mundo. Chuva aumenta o ru\xEDdo de fundo e mascara passos (d\xE1 para usar na furtividade).",
      look: "Garoa fina quase vertical. Chuva com respingos no asfalto e an\xE9is nas po\xE7as, que ficam escuras e espelhadas. Temporal com gotas inclinadas pelo vento, cortinas de \xE1gua passando e rel\xE2mpago duplo que clareia a cena por 0,2 s e revela a horda.",
      budget: "At\xE9 4.000 gotas presas \xE0 c\xE2mera numa caixa de 30 m. Respingos e an\xE9is s\xF3 a menos de 12 m e s\xF3 em cima do que a c\xE2mera v\xEA.",
      network: "O servidor manda o clima e a semente do rel\xE2mpago, para todos verem o mesmo clar\xE3o."
    },
    fog_and_ash: {
      name: "Neblina e cinzas",
      short: "N\xE9voa rasteira em camadas, cinza caindo e o poste com cone de luz.",
      cost: "\u2264 120 sprites",
      costNote: "1 cone de luz",
      when: "Madrugada, perto de rio e em zonas queimadas (cinza). Reduz a vis\xE3o dos zumbis e do jogador.",
      look: "Neblina do motor mais uma camada de n\xE9voa baixa que se move devagar, cinza fina caindo em espiral e o feixe dos postes vis\xEDvel. Silhuetas de zumbis aparecem antes dos detalhes.",
      budget: "At\xE9 60 sprites grandes de n\xE9voa (meia resolu\xE7\xE3o) e 60 de cinza. O cone do poste \xE9 uma malha aditiva, n\xE3o luz volum\xE9trica real.",
      network: "Clima vem do servidor. Densidade \xE9 local por zona."
    },
    scraping_sparks: {
      name: "Fa\xEDscas de raspagem",
      short: "Para-choque arrastando no asfalto: rio de fa\xEDscas que quicam e marca no ch\xE3o.",
      cost: "\u2264 200 fa\xEDscas/s",
      costNote: "1 luz",
      when: "Pe\xE7a de carro em contato com o ch\xE3o ou com parede (para-choque ca\xEDdo, roda sem pneu, carro capotado deslizando).",
      look: "Jato de fa\xEDscas para tr\xE1s do movimento, que quicam no asfalto e apagam do branco para o laranja. Brilho e luz curta no ponto de contato. Marca escura riscada no ch\xE3o.",
      budget: "At\xE9 200 fa\xEDscas por segundo, 1 luz. A mais de 40 m vira s\xF3 o brilho do ponto.",
      network: "Cosm\xE9tico, a partir do estado da pe\xE7a e da velocidade que j\xE1 s\xE3o replicados."
    },
    engine_smoke: {
      name: "Fuma\xE7a do motor",
      short: "Vapor branco, fuma\xE7a cinza, depois preta com fogo, conforme a condi\xE7\xE3o.",
      cost: "\u2264 120 part.",
      costNote: "cont\xEDnuo",
      paramLabel: "Condi\xE7\xE3o",
      when: "Sempre que o motor est\xE1 ligado ou quente, a partir da condi\xE7\xE3o da pe\xE7a (0 a 100) do brief da frota.",
      look: "100: s\xF3 escapamento. 60: fio de vapor branco saindo pelo cap\xF4. 30: fuma\xE7a cinza constante e fa\xEDsca de vez em quando. 10: fuma\xE7a preta grossa, chamas na grade e luz de fogo, aviso de que vai explodir.",
      budget: "Cont\xEDnuo, ent\xE3o barato: at\xE9 40 part\xEDculas por segundo e 1 luz s\xF3 no estado cr\xEDtico.",
      network: "Sai da condi\xE7\xE3o do motor, que j\xE1 \xE9 replicada."
    },
    fuel_leak: {
      name: "Vazamento e inc\xEAndio do tanque",
      short: "Gasolina pingando, po\xE7a, uma fa\xEDsca e o fogo correndo at\xE9 o tanque.",
      cost: "\u2264 400 part.",
      costNote: "entidade de fogo",
      when: "Tanque furado por tiro ou batida. Fa\xEDsca, tiro ou fogo pr\xF3ximo acende a po\xE7a.",
      look: "Pingos de gasolina com brilho oleoso formando uma po\xE7a que cresce. Um tiro no metal solta fa\xEDsca, o fogo acende na po\xE7a, corre at\xE9 o carro e, se ningu\xE9m apagar, o carro explode.",
      budget: "Pingos: 12 por segundo. Fogo de po\xE7a como o do molotov. A explos\xE3o final \xE9 o efeito seguinte.",
      network: "Po\xE7a e fogo s\xE3o entidades no servidor (podem queimar zumbis e jogadores)."
    },
    car_explosion: {
      name: "Explos\xE3o do carro",
      short: "Bola de fogo, carro pulando, cap\xF4 e portas voando, carca\xE7a queimando.",
      cost: "\u2264 600 part.",
      costNote: "evento raro",
      when: "Tanque em chamas por mais de 4 s, ou dano acima do limite em carro com combust\xEDvel.",
      look: "Explos\xE3o grande (escala 1,8 da granada), o carro pula e cai torto, cap\xF4, portas e uma roda saem voando, vidro estoura em cacos. A lataria fica preta e a carca\xE7a queima com fuma\xE7a preta por minutos.",
      budget: "Pico de 600 part\xEDculas e 34 detritos. \xC9 evento raro e pode passar do teto por evento, nunca do teto global.",
      network: "Explos\xE3o no servidor. O carro vira carca\xE7a (outro prefab) para todos."
    },
    windshield: {
      name: "Para-brisa: sangue e rachadura",
      short: "Vis\xE3o de dentro do carro: pancadas, trincas em 4 est\xE1gios e m\xE3o de sangue.",
      cost: "0 part\xEDculas",
      costNote: "m\xE1scara 4 est\xE1gios",
      when: "Zumbi batendo no para-brisa ou no vidro lateral (brief da frota: vidro aguenta 8 golpes).",
      look: "Cada golpe treme a c\xE2mera e soma uma trinca em estrela. Est\xE1gio 2 e 4 deixam mancha de sangue com marca de m\xE3o escorrendo. No est\xE1gio 4 o vidro est\xE1 branco de rachadura e o pr\xF3ximo golpe quebra.",
      budget: "S\xF3 textura: uma m\xE1scara de rachadura com 4 est\xE1gios e um decal de sangue no vidro. P\xF3 de vidro: 6 part\xEDculas por golpe.",
      network: "O servidor manda a vida do vidro. Sangue no vidro \xE9 local."
    },
    headlights_in_rain: {
      name: "Far\xF3is na chuva",
      short: "Feixe vis\xEDvel, gotas acesas dentro do cone e a horda entrando na luz.",
      cost: "\u2264 600 gotas acesas",
      costNote: "2 spots sem sombra",
      when: "Far\xF3is ligados \xE0 noite, com chuva ou neblina.",
      look: "Dois cones de luz vis\xEDveis no ar, gotas de chuva que brilham s\xF3 dentro do feixe e silhuetas de zumbi que acendem quando entram na luz. Fora do cone, a chuva quase some.",
      budget: "2 spotlights sem sombra, 2 cones aditivos e at\xE9 600 gotas extras s\xF3 dentro do cone. Far\xF3is de carros a mais de 40 m ficam s\xF3 como cone, sem luz real.",
      network: "Estado do farol j\xE1 \xE9 replicado com o carro."
    },
    damage_and_bite: {
      name: "Dano e mordida",
      short: "Borda vermelha do lado do golpe, sangue na lente e o pulso da mordida.",
      cost: "p\xF3s-processo",
      costNote: "s\xF3 local",
      when: "Jogador recebe golpe (com dire\xE7\xE3o) ou mordida (infec\xE7\xE3o 100%, regra dos personagens).",
      look: "Golpe: borda vermelha do lado de onde veio, tremor curto e respingos na lente. Mordida: clar\xE3o vermelho na tela inteira, a cor some por 2 s, batimento pulsando no t\xFAnel escuro e sangue grande na lente que escorre.",
      budget: "Efeito de p\xF3s-processo e uma camada de lente. Nenhuma part\xEDcula no mundo al\xE9m do sangue normal.",
      network: "S\xF3 na tela de quem levou. Os outros veem o sangue no mundo."
    },
    infection_phases: {
      name: "Fases da infec\xE7\xE3o",
      short: "Mal-estar, febre com borda fria, del\xEDrio com fantasmas e o fim.",
      cost: "p\xF3s-processo",
      costNote: "s\xF3 local",
      paramLabel: "Fase",
      when: "Fases do brief de personagens: 2\u201312 h mal-estar, 12\u201330 h febre, 30\u201348 h del\xEDrio, 48 h morte.",
      look: "Mal-estar: cor um pouco lavada e vinheta que respira devagar. Febre: borda fria azulada s\xF3 para o infectado, desfoque em ondas, tosse que treme a c\xE2mera. Del\xEDrio: aberra\xE7\xE3o de cor, matiz que oscila e zumbis falsos que piscam na neblina. 48 h: quase sem cor, tom verde, t\xFAnel escuro e batimento.",
      budget: "S\xF3 p\xF3s-processo. Os fantasmas do del\xEDrio s\xE3o 3 inst\xE2ncias do zumbi sem colis\xE3o, s\xF3 no cliente infectado.",
      network: "Nunca vai pela rede. O outro jogador percebe s\xF3 a tosse e a respira\xE7\xE3o (ver \u201CTosse e respira\xE7\xE3o\u201D)."
    },
    panic: {
      name: "P\xE2nico",
      short: "A mira treme, o t\xFAnel fecha conforme a horda chega e o cora\xE7\xE3o acelera.",
      cost: "p\xF3s-processo",
      costNote: "s\xF3 local",
      when: "Medidor de p\xE2nico dos personagens (sobe com zumbis vis\xEDveis, corredores e companheiro morto). Efeitos acima de 60 e de 90.",
      look: "Tremor fino e constante na c\xE2mera (a mira treme), vinheta escura que fecha conforme o zumbi mais pr\xF3ximo chega e pulsa com o batimento, que acelera de 70 para 150 bpm. A cor perde for\xE7a.",
      budget: "S\xF3 p\xF3s-processo e ru\xEDdo de c\xE2mera.",
      network: "Local. O p\xE2nico dos outros aparece na mira deles e no grito (som)."
    },
    bloater_blindness: {
      name: "Cegueira do Inchado",
      short: "G\xE1s verde na cara: tela turva por 5 s e muco na lente.",
      cost: "p\xF3s + 30 part.",
      costNote: "entidade do servidor",
      when: "Jogador dentro da nuvem do Inchado (raio 4 m) quando ela nasce.",
      look: "Nuvem verde explode entre o zumbi e a c\xE2mera, a tela fica verde e desfocada e clareia em 5 s, com gotas de muco verde na lente que escorrem. Tosse treme a c\xE2mera duas vezes.",
      budget: "P\xF3s-processo + 30 sprites de g\xE1s perto da c\xE2mera, com fade para n\xE3o cobrir a tela inteira de part\xEDcula.",
      network: "A cegueira vem da entidade no servidor; o visual \xE9 local."
    },
    campfire: {
      name: "Fogueira do acampamento",
      short: "Chama baixa, brasas subindo em espiral e luz quente tremendo.",
      cost: "\u2264 120 part.",
      costNote: "1 luz de fogo",
      when: "Fogueira acesa pelo grupo ou por NPCs. Esquenta, ilumina e atrai zumbis de longe (luz).",
      look: "Chamas pequenas e baixas, brasas que sobem girando e somem, fuma\xE7a fina e uma luz quente que treme e pinta o sobrevivente.",
      budget: "120 part\xEDculas e 1 luz de fogo. V\xE1rias fogueiras do acampamento dividem a mesma luz se estiverem a menos de 6 m.",
      network: "Objeto de cena replicado (aceso ou apagado). Visual local."
    },
    cough_and_breath: {
      name: "Tosse, respira\xE7\xE3o e lanterna",
      short: "Vapor da respira\xE7\xE3o no frio, tosse da febre vis\xEDvel para os outros e feixe da lanterna.",
      cost: "\u2264 40 part.",
      costNote: "1 spot com sombra",
      when: "Noite fria: respira\xE7\xE3o sempre. Febre da infec\xE7\xE3o: tosse a cada poucos segundos, aud\xEDvel a 10 m.",
      look: "Sopro curto de vapor a cada 2,4 s. Na tosse, tr\xEAs sopros r\xE1pidos e maiores e o corpo d\xE1 um tranco. A lanterna mostra o feixe na neblina e \xE9 a \xFAnica luz com sombra.",
      budget: "Vapor: 8 part\xEDculas por sopro, s\xF3 a menos de 15 m. Lanterna: 1 spot com sombra por jogador, s\xF3 a do jogador local projeta sombra.",
      network: "A tosse \xE9 o sinal social da infec\xE7\xE3o: o servidor manda o evento de tosse (sem dizer que \xE9 infec\xE7\xE3o) e os outros veem o vapor e ouvem."
    }
  };
  var locales = {
    en: {
      effects: en,
      sheet: { when: "When", look: "Look", budget: "Budget", network: "Network", quality: "Quality", replay: "Replay", auto: "Auto replay" },
      groups: { explosions: "Explosions", creatures: "Zombies", weapons: "Weapons and explosives", world: "Map, weather and destruction", destruction: "Scenery destruction", vehicles: "Vehicles", screen: "Characters and screen effects" }
    },
    "pt-BR": {
      effects: ptBR,
      sheet: { when: "Quando", look: "Visual", budget: "Or\xE7amento", network: "Rede", quality: "Qualidade", replay: "Repetir", auto: "Repeti\xE7\xE3o autom\xE1tica" },
      groups: { explosions: "Explos\xF5es", creatures: "Zumbis", weapons: "Armas e explosivos", world: "Mapa, clima e destrui\xE7\xE3o", destruction: "Destrui\xE7\xE3o de cen\xE1rio", vehicles: "Ve\xEDculos", screen: "Personagens e efeitos de tela" }
    }
  };
  var resolveStrings = (locale) => locales[locale ?? "en"] ?? locales.en;
  var DEGREES = 180 / Math.PI;

  // src/shaders/past-far.ts
  var KEEP_PAST_FAR = "gl_Position.z=min(gl_Position.z,gl_Position.w*0.99999);";

  // src/shaders/glow.ts
  var GLOW_VERTEX = `attribute vec4 aP;attribute vec4 aC;varying vec2 vU;varying vec4 vC;
void main(){vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);vec3 Up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
vec3 wp=aP.xyz+(R*position.x+Up*position.y)*aP.w;vU=position.xy;vC=aC;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);${KEEP_PAST_FAR}}`;
  var GLOW_FRAGMENT = `varying vec2 vU;varying vec4 vC;void main(){float r=dot(vU,vU);if(r>1.)discard;float f=exp(-r*4.2)-.015;gl_FragColor=vec4(vC.rgb*vC.a*max(f,0.),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

  // src/shaders/noise.ts
  var GL_NOISE = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;

  // src/shaders/puff.ts
  var PUFF_BASE = (PUFF_REACH - 0.5).toFixed(2);
  var PUFF_VERTEX = `${GL_NOISE}
attribute vec4 aP;attribute vec4 aD;attribute vec3 aC;attribute vec4 aK;attribute vec4 aK2;attribute vec4 aK3;varying vec4 vK;varying vec4 vK2;varying vec4 vK3;
varying vec3 vWP;varying vec3 vL;varying vec4 vD;varying vec3 vC;
void main(){
  vec3 p=position;
  float s=aD.z;
  float n=vn(p*1.6+vec3(s*11.0,s*7.0,s*3.0));
  p*=${PUFF_BASE}+0.5*n;
  float a=s*6.2831;float c=cos(a),si=sin(a);p.xz=mat2(c,-si,si,c)*p.xz;
  vL=p;
  vec3 wp=aP.xyz+p*aP.w;
  vWP=wp;vD=aD;vC=aC;vK=aK;vK2=aK2;vK3=aK3;
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.0);
  ${KEEP_PAST_FAR}
}`;
  var PUFF_FRAGMENT = `${GL_NOISE}
uniform vec3 uLight;uniform vec3 uSky;uniform vec3 uGround;uniform vec3 uGlowPos;uniform vec3 uGlowCol;uniform float uGlowI;uniform float uFlameOpacity;uniform float uSmokeOpacity;
varying vec4 vK;varying vec4 vK2;varying vec4 vK3;varying vec3 vWP;varying vec3 vL;varying vec4 vD;varying vec3 vC;
vec3 L(vec3 c){return pow(c,vec3(2.2));}
vec3 ramp(float h){
  vec3 c0=L(vec3(.36,.07,.03)),c1=L(vec3(.76,.21,.1)),c2=L(vec3(1.,.54,.16)),c3=L(vec3(1.,.83,.42)),c4=L(vec3(1.,.96,.84));
  if(h<.25)return mix(c0,c1,h/.25);
  if(h<.5)return mix(c1,c2,(h-.25)/.25);
  if(h<.8)return mix(c2,c3,(h-.5)/.3);
  return mix(c3,c4,clamp((h-.8)/.4,0.,1.));
}
void main(){
  // cut at the face of a wall within reach (Puff.cuts): smoke flattens on the wall, it does not show through on its other side
  if(dot(vWP,vK.xyz)<vK.w||dot(vWP,vK2.xyz)<vK2.w||dot(vWP,vK3.xyz)<vK3.w)discard;
  vec3 N=normalize(cross(dFdx(vWP),dFdy(vWP)));
  float age=vD.x,heat=vD.y,kind=vD.w;
  float n=vn(vL*2.4+vD.z*13.0);
  float diss=smoothstep(.5,1.,age);
  if(n<diss*1.08-.04)discard;
  float lam=max(dot(N,uLight),0.);
  float band=lam>.55?1.:lam>.15?.68:.42;
  // soot: a dark smoke still scatters some light, so it never goes flat black, and its rim takes the sky so its volume reads (only the dark puffs; the rest as the Lab)
  float dark=1.-smoothstep(.02,.12,dot(vC,vec3(.2126,.7152,.0722)));
  vec3 alb=max(vC,vec3(.055)*dark);
  vec3 col=alb*(vec3(.5,.56,.7)*band*1.05+vec3(.2,.19,.18)+uGround*(.4-.4*N.y));
  float rim=pow(1.-clamp(abs(dot(N,normalize(cameraPosition-vWP))),0.,1.),2.);
  col+=dark*rim*(uSky*.9+alb);
  vec3 tg=uGlowPos-vWP;float dg=length(tg)+.001;
  float gi=uGlowI/(1.+dg*dg*.05)*(.3+.7*max(dot(N,tg/dg),0.));
  col+=uGlowCol*gi*alb*1.6;
  float h=heat*(.72+.56*n)+heat*(-N.y)*.18;
  float hot=0.;
  if(h>.05){
    float hq=floor(h*5.+.5)/5.;
    vec3 fc=ramp(clamp(hq,0.,1.2))*(1.1+3.1*hq);
    hot=smoothstep(.04,.2,h);
    col=mix(col,fc,hot);
  }
  if(kind>2.5&&kind<3.5){col+=vec3(.02,.025,.03);}
  // the same puff is flame where it is hot and smoke where it is not: one layer, the look of each in a uniform (PuffLook), 1 and 1 the Lab's opaque
  gl_FragColor=vec4(col,mix(uSmokeOpacity,uFlameOpacity,hot));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
  var SOFT_PUFF_VERTEX = `${GL_NOISE}
attribute vec4 aP;attribute vec4 aD;attribute vec3 aC;attribute vec4 aK;attribute vec4 aK2;attribute vec4 aK3;varying vec4 vK;varying vec4 vK2;varying vec4 vK3;
varying vec3 vWP;varying vec3 vL;varying vec4 vD;varying vec3 vC;varying vec3 vN;
void main(){
  vec3 p=position;
  vec3 q=normalize(position);
  float s=aD.z;
  float n=vn(p*1.6+vec3(s*11.0,s*7.0,s*3.0));
  p*=${PUFF_BASE}+0.5*n;
  float a=s*6.2831;float c=cos(a),si=sin(a);p.xz=mat2(c,-si,si,c)*p.xz;q.xz=mat2(c,-si,si,c)*q.xz;
  vL=p;vN=q;
  vec3 wp=aP.xyz+p*aP.w;
  vWP=wp;vD=aD;vC=aC;vK=aK;vK2=aK2;vK3=aK3;
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.0);
  ${KEEP_PAST_FAR}
}`;
  var SOFT_PUFF_FRAGMENT = `${GL_NOISE}
uniform vec3 uLight;uniform vec3 uSky;uniform vec3 uGround;uniform vec3 uGlowPos;uniform vec3 uGlowCol;uniform float uGlowI;
varying vec4 vK;varying vec4 vK2;varying vec4 vK3;varying vec3 vWP;varying vec3 vL;varying vec4 vD;varying vec3 vC;varying vec3 vN;
vec3 L(vec3 c){return pow(c,vec3(2.2));}
vec3 ramp(float h){
  vec3 c0=L(vec3(.36,.07,.03)),c1=L(vec3(.76,.21,.1)),c2=L(vec3(1.,.54,.16)),c3=L(vec3(1.,.83,.42)),c4=L(vec3(1.,.96,.84));
  if(h<.25)return mix(c0,c1,h/.25);
  if(h<.5)return mix(c1,c2,(h-.25)/.25);
  if(h<.8)return mix(c2,c3,(h-.5)/.3);
  return mix(c3,c4,clamp((h-.8)/.4,0.,1.));
}
void main(){
  // cut at the face of a wall within reach (Puff.cuts): smoke flattens on the wall, it does not show through on its other side
  if(dot(vWP,vK.xyz)<vK.w||dot(vWP,vK2.xyz)<vK2.w||dot(vWP,vK3.xyz)<vK3.w)discard;
  float age=vD.x,heat=vD.y,kind=vD.w;
  float n=vn(vL*2.4+vD.z*13.0);
  // the sphere's own normal, roughened by the noise: a billowing cloud, never facets
  vec3 g=vec3(vn(vL*3.1+vD.z*5.0),vn(vL*3.1+vD.z*5.0+7.3),vn(vL*3.1+vD.z*5.0+13.7))-.5;
  vec3 N=normalize(normalize(vN)+g*.9);
  vec3 V=normalize(cameraPosition-vWP);
  float lam=max(dot(N,uLight),0.);
  float light=.42+.62*smoothstep(-.1,.9,lam);
  float dark=1.-smoothstep(.02,.12,dot(vC,vec3(.2126,.7152,.0722)));
  vec3 alb=max(vC,vec3(.055)*dark);
  vec3 col=alb*(vec3(.5,.56,.7)*light*1.05+vec3(.2,.19,.18)+uGround*(.4-.4*N.y));
  float rim=pow(1.-clamp(abs(dot(normalize(vN),V)),0.,1.),2.);
  col+=dark*rim*(uSky*.9+alb);
  vec3 tg=uGlowPos-vWP;float dg=length(tg)+.001;
  float gi=uGlowI/(1.+dg*dg*.05)*(.3+.7*max(dot(N,tg/dg),0.));
  col+=uGlowCol*gi*alb*1.6;
  // seen through: thin where the camera grazes the puff, thicker where the noise is, thinning out with age
  float facing=abs(dot(normalize(vN),V));
  float alpha=smoothstep(.0,.75,facing)*(.35+.65*smoothstep(.2,.8,n))*(1.-smoothstep(.3,1.,age))*.78;
  float h=heat*(.72+.56*n)+heat*(-N.y)*.18;
  if(h>.05){
    vec3 fc=ramp(clamp(h,0.,1.2))*(1.1+3.1*h);
    float hot=smoothstep(.04,.2,h);
    col=mix(col,fc,hot);
    alpha=max(alpha,hot*smoothstep(.0,.45,facing)*(1.-smoothstep(.5,1.,age)));
  }
  if(kind>2.5&&kind<3.5){col+=vec3(.02,.025,.03);}
  if(alpha<.01)discard;
  gl_FragColor=vec4(col,alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

  // src/shaders/spark.ts
  var SPARK_VERTEX = `
attribute vec3 aPos;attribute vec3 aVel;attribute vec4 aE;varying vec2 vU;varying vec4 vE;
void main(){
  float sp=length(aVel)+1e-4;vec3 d=aVel/sp;
  vec3 tc=normalize(cameraPosition-aPos);
  vec3 sd=normalize(cross(d,tc)+vec3(1e-5));
  float len=max(aE.y*2.5,min(sp*aE.z,2.2));
  vec3 wp=aPos+sd*position.x*aE.y-d*position.y*len;
  vU=position.xy;vE=aE;
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
  ${KEEP_PAST_FAR}
}`;
  var SPARK_FRAGMENT = `
varying vec2 vU;varying vec4 vE;
void main(){
  float age=vE.x,k=vE.w;
  float w=1.-abs(vU.x)*2.;w=w*w;
  float tail=1.-vU.y;
  vec3 c;
  if(k<.5){c=mix(vec3(4.,3.3,2.2),vec3(2.4,.7,.12),smoothstep(0.,.55,age));c=mix(c,vec3(.5,.06,.02),smoothstep(.55,1.,age));}
  else if(k<1.5){c=mix(vec3(1.6,1.6,1.6),vec3(.35,.35,.36),smoothstep(0.,.4,age));}
  else if(k<2.5){c=mix(vec3(5.,5.,6.),vec3(1.,1.3,2.),smoothstep(0.,.5,age));}
  else if(k<3.5){c=vec3(.9,1.2,1.4)*(1.-age);}
  else {c=mix(vec3(3.2,1.4,.3),vec3(1.2,.25,.05),age);}
  float a=w*(.35+.65*tail)*(1.-smoothstep(.75,1.,age));
  gl_FragColor=vec4(c*a,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

  // src/instanced.ts
  function dynamic(THREE, array, size) {
    return new THREE.InstancedBufferAttribute(array, size).setUsage(THREE.DynamicDrawUsage);
  }
  var NO_CUT2 = -1e9;
  function writeCut(into, n, cut) {
    into[n * 4] = cut.on ? cut.nx : 0;
    into[n * 4 + 1] = cut.on ? cut.ny : 0;
    into[n * 4 + 2] = cut.on ? cut.nz : 0;
    into[n * 4 + 3] = cut.on ? cut.d : NO_CUT2;
  }
  var PUFF_DETAIL = { faceted: 1, soft: 2 };
  var LIGHT_SMOKE = { smokeOpacity: 0.5, writesDepth: false };
  var unit = (value) => Math.min(1, Math.max(0, value ?? 1));
  function resolvePuffLook(style, look = {}) {
    const flameOpacity = unit(look.flameOpacity);
    const smokeOpacity = unit(look.smokeOpacity);
    const transparent = flameOpacity < 1 || smokeOpacity < 1;
    return { detail: Math.min(4, Math.max(0, Math.round(look.detail ?? PUFF_DETAIL[style]))), flameOpacity, smokeOpacity, transparent, writesDepth: look.writesDepth ?? !transparent };
  }
  function createPuffLayer(THREE, pool, uniforms, style = "faceted", look = {}) {
    const resolved = resolvePuffLook(style, look);
    const capacity = pool.capacity;
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.setAttribute("position", new THREE.IcosahedronGeometry(1, resolved.detail).getAttribute("position"));
    const a = new Float32Array(capacity * 4);
    const d = new Float32Array(capacity * 4);
    const c = new Float32Array(capacity * 3);
    const k = new Float32Array(capacity * 4);
    const k2 = new Float32Array(capacity * 4);
    const k3 = new Float32Array(capacity * 4);
    const attributes = [dynamic(THREE, a, 4), dynamic(THREE, d, 4), dynamic(THREE, c, 3), dynamic(THREE, k, 4), dynamic(THREE, k2, 4), dynamic(THREE, k3, 4)];
    geometry.setAttribute("aP", attributes[0]);
    geometry.setAttribute("aD", attributes[1]);
    geometry.setAttribute("aC", attributes[2]);
    geometry.setAttribute("aK", attributes[3]);
    geometry.setAttribute("aK2", attributes[4]);
    geometry.setAttribute("aK3", attributes[5]);
    geometry.instanceCount = 0;
    const material2 = style === "faceted" ? new THREE.ShaderMaterial({
      uniforms: { ...uniforms, uFlameOpacity: { value: resolved.flameOpacity }, uSmokeOpacity: { value: resolved.smokeOpacity } },
      vertexShader: PUFF_VERTEX,
      fragmentShader: PUFF_FRAGMENT,
      transparent: resolved.transparent,
      depthWrite: resolved.writesDepth
    }) : new THREE.ShaderMaterial({ uniforms, vertexShader: SOFT_PUFF_VERTEX, fragmentShader: SOFT_PUFF_FRAGMENT, transparent: true, depthWrite: false });
    const mesh2 = new THREE.Mesh(geometry, material2);
    mesh2.name = "vfx-puffs";
    mesh2.frustumCulled = false;
    return {
      mesh: mesh2,
      sync() {
        let n = 0;
        for (const p of pool.items) {
          a[n * 4] = p.x;
          a[n * 4 + 1] = p.y;
          a[n * 4 + 2] = p.z;
          a[n * 4 + 3] = p.size;
          d[n * 4] = p.age;
          d[n * 4 + 1] = p.heat;
          d[n * 4 + 2] = p.seed;
          d[n * 4 + 3] = p.kind;
          c[n * 3] = p.color[0];
          c[n * 3 + 1] = p.color[1];
          c[n * 3 + 2] = p.color[2];
          writeCut(k, n, p.cuts[0]);
          writeCut(k2, n, p.cuts[1]);
          writeCut(k3, n, p.cuts[2]);
          n++;
        }
        geometry.instanceCount = n;
        for (const attribute of attributes) attribute.needsUpdate = true;
        return n;
      },
      dispose() {
        geometry.dispose();
        material2.dispose();
      }
    };
  }
  function createSparkLayer(THREE, pool) {
    const capacity = pool.capacity;
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    const position = new Float32Array(capacity * 3);
    const velocity = new Float32Array(capacity * 3);
    const extra = new Float32Array(capacity * 4);
    const attributes = [dynamic(THREE, position, 3), dynamic(THREE, velocity, 3), dynamic(THREE, extra, 4)];
    geometry.setAttribute("aPos", attributes[0]);
    geometry.setAttribute("aVel", attributes[1]);
    geometry.setAttribute("aE", attributes[2]);
    geometry.instanceCount = 0;
    const material2 = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: SPARK_VERTEX, fragmentShader: SPARK_FRAGMENT });
    const mesh2 = new THREE.Mesh(geometry, material2);
    mesh2.name = "vfx-sparks";
    mesh2.frustumCulled = false;
    mesh2.renderOrder = 5;
    return {
      mesh: mesh2,
      sync() {
        let n = 0;
        for (const s of pool.items) {
          position[n * 3] = s.x;
          position[n * 3 + 1] = s.y;
          position[n * 3 + 2] = s.z;
          velocity[n * 3] = s.vx;
          velocity[n * 3 + 1] = s.vy;
          velocity[n * 3 + 2] = s.vz;
          extra[n * 4] = s.age;
          extra[n * 4 + 1] = s.w;
          extra[n * 4 + 2] = s.st;
          extra[n * 4 + 3] = s.kind;
          n++;
        }
        geometry.instanceCount = n;
        for (const attribute of attributes) attribute.needsUpdate = true;
        return n;
      },
      dispose() {
        geometry.dispose();
        material2.dispose();
      }
    };
  }
  function createGlowLayer(THREE, pool) {
    const capacity = pool.capacity;
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    const where = new Float32Array(capacity * 4);
    const color = new Float32Array(capacity * 4);
    const attributes = [dynamic(THREE, where, 4), dynamic(THREE, color, 4)];
    geometry.setAttribute("aP", attributes[0]);
    geometry.setAttribute("aC", attributes[1]);
    geometry.instanceCount = 0;
    const material2 = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: GLOW_VERTEX, fragmentShader: GLOW_FRAGMENT });
    const mesh2 = new THREE.Mesh(geometry, material2);
    mesh2.name = "vfx-glows";
    mesh2.frustumCulled = false;
    mesh2.renderOrder = 6;
    return {
      mesh: mesh2,
      sync() {
        let n = 0;
        for (const g of pool.items) {
          where[n * 4] = g.outX;
          where[n * 4 + 1] = g.outY;
          where[n * 4 + 2] = g.outZ;
          where[n * 4 + 3] = g.outSize;
          color[n * 4] = g.color[0];
          color[n * 4 + 1] = g.color[1];
          color[n * 4 + 2] = g.color[2];
          color[n * 4 + 3] = g.outIntensity;
          n++;
        }
        geometry.instanceCount = n;
        for (const attribute of attributes) attribute.needsUpdate = true;
        return n;
      },
      dispose() {
        geometry.dispose();
        material2.dispose();
      }
    };
  }
  function createChunkLayer(THREE, pool, shapes, colorOf) {
    const capacity = pool.capacity;
    const rockMaterial = new THREE.MeshStandardMaterial({ color: 16777215, roughness: 0.85, flatShading: true });
    const plateMaterial = rockMaterial.clone();
    const make = (geometry, material2) => {
      const mesh2 = new THREE.InstancedMesh(geometry, material2, capacity);
      mesh2.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh2.castShadow = true;
      mesh2.receiveShadow = true;
      mesh2.frustumCulled = false;
      mesh2.count = 0;
      mesh2.setColorAt(0, new THREE.Color(1, 1, 1));
      return mesh2;
    };
    const rocks = make(shapes.rock, rockMaterial);
    const plates = make(shapes.plate, plateMaterial);
    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const position = new THREE.Vector3();
    const scale = new THREE.Vector3();
    return {
      rocks,
      plates,
      sync() {
        let rockCount = 0;
        let plateCount = 0;
        for (const chunk of pool.items) {
          euler.set(chunk.rx, chunk.ry, chunk.rz);
          quaternion.setFromEuler(euler);
          matrix.compose(position.set(chunk.x, chunk.y, chunk.z), quaternion, scale.set(chunk.sx, chunk.sy, chunk.sz));
          const mesh2 = chunk.plate ? plates : rocks;
          const index = chunk.plate ? plateCount++ : rockCount++;
          mesh2.setMatrixAt(index, matrix);
          const color = colorOf(chunk);
          const colors = mesh2.instanceColor.array;
          colors[index * 3] = color[0];
          colors[index * 3 + 1] = color[1];
          colors[index * 3 + 2] = color[2];
        }
        rocks.count = rockCount;
        plates.count = plateCount;
        for (const mesh2 of [rocks, plates]) {
          mesh2.instanceMatrix.needsUpdate = true;
          mesh2.instanceColor.needsUpdate = true;
        }
        return rockCount + plateCount;
      },
      dispose() {
        rockMaterial.dispose();
        plateMaterial.dispose();
        rocks.dispose();
        plates.dispose();
      }
    };
  }

  // ../game-render-three/dist/index.js
  var DEFAULT_ANGLE = Math.PI / 3;
  var LIGHT_PRIORITY = {
    blast: 900,
    rocket: 800,
    muzzle: 750,
    fire: 600,
    flare: 500,
    headlight: 400,
    weaponLight: 400,
    lamp: 200,
    street: 150
  };
  var EFFECT_STEP_SECONDS = 1 / 50;

  // src/lights.ts
  var LIGHT_ON_THRESHOLD = 0.05;
  var FIRE_COLOR = 16742954;
  var FIRE_DECAY = 2;
  var BLAST_DECAY = 2;
  function followEntry(budget, handles, index, entry, request) {
    const handle = handles[index] ?? null;
    if (entry.intensity <= LIGHT_ON_THRESHOLD) {
      handle?.release({ fadeMs: 0 });
      handles[index] = null;
      return;
    }
    if (handle?.alive) {
      handle.update({ color: request.color, intensity: request.intensity, distance: request.distance, position: request.position });
      return;
    }
    handles[index] = budget.acquire(request);
  }
  function createLightLayer(THREE, pool, scale, budget) {
    const group = new THREE.Group();
    if (budget) return createBudgetedLightLayer(group, pool, scale, budget);
    const blast = pool.blast.map(() => {
      const light = new THREE.PointLight(16752720, 0, 30, 2);
      light.position.set(0, -50, 0);
      group.add(light);
      return light;
    });
    const fire = pool.fire.map(() => {
      const light = new THREE.PointLight(16742954, 0, 16, 2);
      light.position.set(0, -50, 0);
      group.add(light);
      return light;
    });
    return {
      group,
      sync() {
        let lit = 0;
        pool.blast.forEach((entry, index) => {
          const light = blast[index];
          light.position.set(entry.x, entry.y, entry.z);
          light.distance = entry.distance;
          light.color.setRGB(entry.color[0], entry.color[1], entry.color[2], THREE.LinearSRGBColorSpace);
          light.intensity = entry.intensity * scale;
          if (entry.intensity > 0.05) lit++;
        });
        pool.fire.forEach((entry, index) => {
          const light = fire[index];
          light.position.set(entry.x, entry.y, entry.z);
          light.distance = entry.distance;
          light.intensity = entry.intensity * scale;
          if (entry.intensity > 0.05) lit++;
        });
        return lit;
      },
      dispose() {
        for (const light of [...blast, ...fire]) light.dispose();
      }
    };
  }
  function createBudgetedLightLayer(group, pool, scale, budget) {
    const blast = pool.blast.map(() => null);
    const fire = pool.fire.map(() => null);
    return {
      group,
      sync() {
        let lit = 0;
        pool.blast.forEach((entry, index) => {
          const request = { owner: "vfx.blast", priority: LIGHT_PRIORITY.blast, urgent: true, color: entry.color, intensity: entry.intensity * scale, distance: entry.distance, decay: BLAST_DECAY, position: [entry.x, entry.y, entry.z] };
          followEntry(budget, blast, index, entry, request);
          if (entry.intensity > LIGHT_ON_THRESHOLD) lit++;
        });
        pool.fire.forEach((entry, index) => {
          const request = { owner: "vfx.fire", priority: LIGHT_PRIORITY.fire, color: FIRE_COLOR, intensity: entry.intensity * scale, distance: entry.distance, decay: FIRE_DECAY, position: [entry.x, entry.y, entry.z] };
          followEntry(budget, fire, index, entry, request);
          if (entry.intensity > LIGHT_ON_THRESHOLD) lit++;
        });
        return lit;
      },
      dispose() {
        for (const handle of [...blast, ...fire]) handle?.release({ fadeMs: 0 });
      }
    };
  }

  // src/canvas.ts
  var SCORCH_SEED = 5;
  var TEXTURE_SIZE = 256;
  var FULL_TURN = Math.PI * 2;
  function createTextureStream() {
    return lehmer(SCORCH_SEED);
  }
  function blankCanvas() {
    return { width: 0, height: 0, getContext: () => null };
  }
  function defaultCanvas() {
    if (typeof document === "undefined") return blankCanvas();
    return document.createElement("canvas");
  }
  function paint(createCanvas, draw) {
    const canvas = createCanvas();
    canvas.width = TEXTURE_SIZE;
    canvas.height = TEXTURE_SIZE;
    const context = canvas.getContext("2d");
    if (context) draw(context, TEXTURE_SIZE);
    return canvas;
  }
  function drawScorch(context, size, random) {
    context.clearRect(0, 0, size, size);
    const center = size / 2;
    for (let ray = 0; ray < 60; ray++) {
      const angle = random.next() * FULL_TURN;
      const length = center * (0.55 + random.next() * 0.42);
      context.strokeStyle = `rgba(8,6,5,${0.25 + random.next() * 0.35})`;
      context.lineWidth = 2 + random.next() * 6;
      context.beginPath();
      context.moveTo(center, center);
      context.lineTo(center + Math.cos(angle) * length, center + Math.sin(angle) * length);
      context.stroke();
    }
    const gradient = context.createRadialGradient(center, center, 0, center, center, center * 0.72);
    gradient.addColorStop(0, "rgba(4,3,3,.96)");
    gradient.addColorStop(0.55, "rgba(10,8,7,.85)");
    gradient.addColorStop(1, "rgba(14,11,9,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
    for (let spot = 0; spot < 26; spot++) {
      context.fillStyle = `rgba(60,40,28,${0.15 + random.next() * 0.2})`;
      context.beginPath();
      context.arc(center + random.between(-0.4, 0.4) * center, center + random.between(-0.4, 0.4) * center, 2 + random.next() * 7, 0, 7);
      context.fill();
    }
  }
  function drawDirt(context, size, random) {
    const center = size / 2;
    context.clearRect(0, 0, size, size);
    const gradient = context.createRadialGradient(center, center, 0, center, center, center);
    gradient.addColorStop(0, "rgba(92,72,52,1)");
    gradient.addColorStop(0.6, "rgba(118,92,64,1)");
    gradient.addColorStop(0.82, "rgba(80,64,50,.8)");
    gradient.addColorStop(1, "rgba(40,36,34,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
    for (let speck = 0; speck < 420; speck++) {
      const angle = random.next() * FULL_TURN;
      const distance = Math.sqrt(random.next()) * center * 0.8;
      context.fillStyle = random.next() < 0.5 ? "rgba(40,30,22,.5)" : "rgba(160,132,96,.5)";
      context.beginPath();
      context.arc(center + Math.cos(angle) * distance, center + Math.sin(angle) * distance, 1 + random.next() * 3.5, 0, 7);
      context.fill();
    }
  }
  function createMarkTextures(THREE, createCanvas) {
    const make = createCanvas ?? defaultCanvas;
    const random = createTextureStream();
    const texture = (canvas) => {
      const result = new THREE.CanvasTexture(canvas);
      result.colorSpace = THREE.SRGBColorSpace;
      result.anisotropy = 4;
      return result;
    };
    const scorch = [0, 1, 2].map(() => texture(paint(make, (context, size) => drawScorch(context, size, random))));
    const dirt = texture(paint(make, (context, size) => drawDirt(context, size, random)));
    return { scorch, dirt };
  }

  // src/marks.ts
  var FLAT_STEPS_PER_METRE = 8;
  var MAX_FLAT_STEPS = 48;
  var DUG_STEPS_PER_METRE = 20;
  var MAX_DUG_STEPS = 64;
  var FLAT_TOLERANCE = 2e-3;
  var MIN_CONFORM_STEPS = 16;
  var BLOOD_GROW_RATE = 1.2;
  var BLOOD_START_GROWTH = 0.05;
  var DEFAULT_MAX_GROUND_MARKS = 64;
  var DEFAULT_MAX_ROCKS = 512;
  var DEFAULT_MAX_BLOOD = 256;
  var MAX_SPARE_GROUND_GEOMETRIES = 16;
  function createMarkLayer(THREE, options) {
    const group = new THREE.Group();
    const textures = createMarkTextures(THREE, options.createCanvas);
    const owned = [...textures.scorch, textures.dirt];
    const scorchMaterials = textures.scorch.map((map) => {
      const material2 = new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      owned.push(material2);
      return material2;
    });
    const dirtMaterial = new THREE.MeshStandardMaterial({
      map: textures.dirt,
      transparent: true,
      depthWrite: false,
      roughness: 1,
      flatShading: true,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    owned.push(dirtMaterial);
    const bloodMaterial = new THREE.MeshStandardMaterial({ color: 6031882, roughness: 0.15, metalness: 0.1, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    const bloodGeometry = new THREE.CircleGeometry(0.5, 9).rotateX(-Math.PI / 2);
    owned.push(bloodMaterial, bloodGeometry);
    const scrapeMaterial = new THREE.MeshStandardMaterial({ color: 16777215, roughness: 0.6, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    const scrapeGeometry = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    owned.push(scrapeMaterial, scrapeGeometry);
    const maxGroundMarks = options.maxGroundMarks ?? DEFAULT_MAX_GROUND_MARKS;
    const instanced = {};
    function rockMaterial() {
      if (!instanced.rockMaterial) {
        instanced.rockMaterial = new THREE.MeshStandardMaterial({ color: 16777215, roughness: 0.9, metalness: 0, flatShading: true });
        owned.push(instanced.rockMaterial);
      }
      return instanced.rockMaterial;
    }
    function bloodMesh() {
      return instanced.blood ?? (instanced.blood = attach(createInstanced(bloodGeometry, bloodMaterial, options.maxBlood ?? DEFAULT_MAX_BLOOD)));
    }
    function scrapeMesh() {
      return instanced.scrape ?? (instanced.scrape = attach(createInstanced(scrapeGeometry, scrapeMaterial, SCRAPE_LIMIT, true)));
    }
    function rockMesh() {
      return instanced.rock ?? (instanced.rock = attach(createInstanced(options.rockGeometry, rockMaterial(), options.maxRocks ?? DEFAULT_MAX_ROCKS, true), true));
    }
    function plateMesh() {
      return instanced.plate ?? (instanced.plate = attach(createInstanced(options.plateGeometry, rockMaterial(), options.maxRocks ?? DEFAULT_MAX_ROCKS, true), true));
    }
    function attach(mesh2, castShadow = false) {
      mesh2.castShadow = castShadow;
      group.add(mesh2);
      return mesh2;
    }
    let probeGeometry;
    const groundMarks = [];
    const spareGeometries = [];
    const blood = [];
    const placed = { blood: 0, rock: 0, plate: 0, scrape: 0 };
    const matrix = new THREE.Matrix4();
    const position = new THREE.Vector3();
    const quaternion = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const scale = new THREE.Vector3();
    const color = new THREE.Color();
    const up = new THREE.Vector3(0, 1, 0);
    function createInstanced(geometry, material2, capacity, coloured = false) {
      const mesh2 = new THREE.InstancedMesh(geometry, material2, capacity);
      if (coloured) mesh2.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3);
      mesh2.count = 0;
      mesh2.frustumCulled = false;
      mesh2.receiveShadow = true;
      return mesh2;
    }
    function takeSpare(vertexCount) {
      const found = spareGeometries.findIndex((geometry) => geometry.getAttribute("position").count === vertexCount);
      return found < 0 ? void 0 : spareGeometries.splice(found, 1)[0];
    }
    function evictOldestGroundMark() {
      const oldest = groundMarks.shift();
      group.remove(oldest.mesh);
      spareGeometries.push(oldest.mesh.geometry);
      if (spareGeometries.length > MAX_SPARE_GROUND_GEOMETRIES) spareGeometries.shift().dispose();
    }
    const heightAt = options.heightAt ?? ((x, z) => options.ground?.heightAt(x, z) ?? 0);
    function groundDipsUnder(x, z, radius) {
      const centre = heightAt(x, z);
      for (const share of [0.25, 0.5, 0.75]) {
        for (let ray = 0; ray < 8; ray++) {
          const angle = ray / 8 * Math.PI * 2;
          if (Math.abs(heightAt(x + Math.cos(angle) * radius * share, z + Math.sin(angle) * radius * share) - centre) > FLAT_TOLERANCE) return true;
        }
      }
      return false;
    }
    function conform(mark, material2) {
      const radius = mark.radius;
      const dug = options.heightAt !== void 0 && groundDipsUnder(mark.x, mark.z, radius);
      const steps = Math.max(MIN_CONFORM_STEPS, Math.min(dug ? MAX_DUG_STEPS : MAX_FLAT_STEPS, Math.round(radius * (dug ? DUG_STEPS_PER_METRE : FLAT_STEPS_PER_METRE))));
      if (groundMarks.length >= maxGroundMarks) evictOldestGroundMark();
      const geometry = takeSpare((steps + 1) * (steps + 1)) ?? new THREE.PlaneGeometry(2, 2, steps, steps).rotateX(-Math.PI / 2);
      const grid = geometry.attributes.position;
      const cell = 2 / steps;
      const cos2 = Math.cos(mark.rotation);
      const sin2 = Math.sin(mark.rotation);
      for (let index = 0; index < grid.count; index++) {
        const localX = Math.fround(index % (steps + 1) * cell - 1) * radius;
        const localZ = Math.fround(Math.floor(index / (steps + 1)) * cell - 1) * radius;
        const worldX = mark.x + localX * cos2 - localZ * sin2;
        const worldZ = mark.z + localX * sin2 + localZ * cos2;
        grid.setXYZ(index, worldX, heightAt(worldX, worldZ) + mark.lift, worldZ);
      }
      grid.needsUpdate = true;
      geometry.computeVertexNormals();
      geometry.attributes.normal.needsUpdate = true;
      geometry.boundingSphere = null;
      geometry.boundingBox = null;
      const mesh2 = new THREE.Mesh(geometry, material2);
      mesh2.receiveShadow = true;
      group.add(mesh2);
      groundMarks.push({ mesh: mesh2, steps });
    }
    function addRock(mark) {
      const mesh2 = mark.plate ? plateMesh() : rockMesh();
      const slot = mark.plate ? "plate" : "rock";
      const index = placed[slot]++ % mesh2.instanceMatrix.count;
      quaternion.setFromEuler(euler.set(mark.rotation[0], mark.rotation[1], mark.rotation[2]));
      mesh2.setMatrixAt(index, matrix.compose(position.set(mark.x, mark.y, mark.z), quaternion, scale.set(mark.scale[0], mark.scale[1], mark.scale[2])));
      mesh2.setColorAt(index, mark.rgb ? color.setRGB(mark.rgb[0], mark.rgb[1], mark.rgb[2], THREE.LinearSRGBColorSpace) : color.set(mark.color));
      mesh2.count = Math.min(placed[slot], mesh2.instanceMatrix.count);
      mesh2.instanceMatrix.needsUpdate = true;
      mesh2.instanceColor.needsUpdate = true;
    }
    function writeBlood(index, drawn, growth) {
      quaternion.setFromAxisAngle(up, drawn.rotation);
      const mesh2 = bloodMesh();
      mesh2.setMatrixAt(index, matrix.compose(position.set(drawn.position[0], drawn.position[1], drawn.position[2]), quaternion, scale.set(drawn.scaleX * growth, 1, drawn.scaleZ * growth)));
      mesh2.instanceMatrix.needsUpdate = true;
    }
    function addBlood(mark) {
      const index = placed.blood++ % bloodMesh().instanceMatrix.count;
      const drawn = { position: [mark.x, mark.y, mark.z], rotation: mark.rotation, scaleX: mark.scaleX, scaleZ: mark.scaleZ, age: 0 };
      blood[index] = drawn;
      writeBlood(index, drawn, BLOOD_START_GROWTH);
      bloodMesh().count = Math.min(placed.blood, bloodMesh().instanceMatrix.count);
    }
    function addScrape2(mark) {
      const mesh2 = scrapeMesh();
      const index = placed.scrape++ % mesh2.instanceMatrix.count;
      quaternion.setFromAxisAngle(up, -mark.rotation);
      mesh2.setMatrixAt(index, matrix.compose(position.set(mark.x, mark.y, mark.z), quaternion, scale.set(mark.length, 1, mark.width)));
      mesh2.setColorAt(index, color.set(mark.color));
      mesh2.count = Math.min(placed.scrape, mesh2.instanceMatrix.count);
      mesh2.instanceMatrix.needsUpdate = true;
      mesh2.instanceColor.needsUpdate = true;
    }
    function build(mark) {
      if (mark.kind === "scorch") conform(mark, scorchMaterials[mark.variant]);
      else if (mark.kind === "dirt") conform(mark, dirtMaterial);
      else if (mark.kind === "rock") addRock(mark);
      else if (mark.kind === "scrape") addScrape2(mark);
      else addBlood(mark);
    }
    function clearMarks() {
      for (const drawn of groundMarks) group.remove(drawn.mesh);
      for (const drawn of groundMarks) drawn.mesh.geometry.dispose();
      groundMarks.length = 0;
      for (const geometry of spareGeometries) geometry.dispose();
      spareGeometries.length = 0;
      blood.length = 0;
      placed.blood = placed.rock = placed.plate = placed.scrape = 0;
      for (const mesh2 of [instanced.blood, instanced.rock, instanced.plate, instanced.scrape]) if (mesh2) mesh2.count = 0;
    }
    return {
      group,
      handle(event) {
        if (event.type === "clear") clearMarks();
        else build(event.mark);
      },
      prepare() {
        bloodMesh();
        rockMesh();
        plateMesh();
        scrapeMesh();
      },
      probes() {
        probeGeometry ?? (probeGeometry = new THREE.PlaneGeometry(1e-3, 1e-3).rotateX(-Math.PI / 2));
        return [...scorchMaterials, dirtMaterial].map((material2) => {
          const mesh2 = new THREE.Mesh(probeGeometry, material2);
          mesh2.receiveShadow = true;
          mesh2.frustumCulled = false;
          return mesh2;
        });
      },
      update(dt) {
        for (let index = 0; index < blood.length; index++) {
          const drawn = blood[index];
          if (!drawn || drawn.age > 1) continue;
          drawn.age += dt * BLOOD_GROW_RATE;
          writeBlood(index, drawn, Math.max(BLOOD_START_GROWTH, 1 - Math.pow(1 - Math.min(1, drawn.age), 2.5)));
        }
      },
      count: () => groundMarks.length + [instanced.blood, instanced.rock, instanced.plate, instanced.scrape].filter((mesh2) => mesh2 && mesh2.count > 0).length,
      dispose() {
        clearMarks();
        for (const mesh2 of [instanced.blood, instanced.rock, instanced.plate, instanced.scrape]) mesh2?.dispose();
        probeGeometry?.dispose();
        for (const item of owned) item.dispose();
      }
    };
  }

  // src/mesh-layer.ts
  var SPHERE_DEFAULT_WIDTH = 8;
  var SPHERE_DEFAULT_HEIGHT = 6;
  var MAX_PARKED_MESHES_PER_KIND = 256;
  function geometryOf(THREE, particle) {
    switch (particle.shape) {
      case "cone":
        return new THREE.ConeGeometry(1, 1, particle.segments || void 0, particle.segments2 || 1, false);
      case "cone_open":
        return new THREE.ConeGeometry(1, 1, particle.segments || void 0, particle.segments2 || 1, true);
      case "sphere":
        return new THREE.SphereGeometry(1, particle.segments || SPHERE_DEFAULT_WIDTH, particle.segments2 || SPHERE_DEFAULT_HEIGHT);
      case "icosahedron":
        return new THREE.IcosahedronGeometry(1, particle.segments);
    }
  }
  function isCone(particle) {
    return particle.shape === "cone" || particle.shape === "cone_open";
  }
  function materialOf(THREE, particle) {
    if (particle.lit) return new THREE.MeshStandardMaterial({ color: particle.color, roughness: 1, metalness: 0, transparent: true, opacity: particle.opacity, depthWrite: false });
    return new THREE.MeshBasicMaterial({ color: particle.color, transparent: true, opacity: particle.opacity, depthWrite: false, ...particle.additive ? { blending: THREE.AdditiveBlending } : {} });
  }
  function createMeshLayerProbes(THREE) {
    const geometry = new THREE.BoxGeometry(1e-3, 1e-3, 1e-3);
    return [{ lit: true, additive: false }, { lit: false, additive: false }, { lit: false, additive: true }].map(
      (kind) => new THREE.Mesh(geometry, materialOf(THREE, { ...kind, color: 8421504, opacity: 0.5 }))
    );
  }
  function geometryKeyOf(particle) {
    return `${particle.shape}:${particle.segments}:${particle.segments2}`;
  }
  function createMeshLayer(THREE, pool) {
    const group = new THREE.Group();
    group.name = "workshop-meshes";
    const drawn = /* @__PURE__ */ new Map();
    const geometries = /* @__PURE__ */ new Map();
    const parked = /* @__PURE__ */ new Map();
    const frame = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const turn = new THREE.Quaternion();
    const offset = new THREE.Vector3();
    let stamp = 0;
    function geometryFor(particle) {
      const key = geometryKeyOf(particle);
      let geometry = geometries.get(key);
      if (!geometry) {
        geometry = geometryOf(THREE, particle);
        geometries.set(key, geometry);
      }
      return geometry;
    }
    function acquire(particle) {
      const parkingKey = `${geometryKeyOf(particle)}|${particle.lit}|${particle.additive}`;
      const mesh2 = parked.get(parkingKey)?.pop() ?? new THREE.Mesh(geometryFor(particle), materialOf(THREE, particle));
      mesh2.material.color.set(particle.color);
      mesh2.frustumCulled = false;
      mesh2.renderOrder = particle.additive ? 5 : 3;
      group.add(mesh2);
      return { mesh: mesh2, parkingKey, stamp };
    }
    function park(entry) {
      entry.mesh.removeFromParent();
      let free = parked.get(entry.parkingKey);
      if (!free) {
        free = [];
        parked.set(entry.parkingKey, free);
      }
      if (free.length < MAX_PARKED_MESHES_PER_KIND) free.push(entry.mesh);
      else entry.mesh.material.dispose();
    }
    return {
      group,
      sync() {
        stamp++;
        for (const particle of pool.particles) {
          let entry = drawn.get(particle.id);
          if (!entry) {
            entry = acquire(particle);
            drawn.set(particle.id, entry);
          }
          entry.stamp = stamp;
          const mesh2 = entry.mesh;
          frame.set(particle.frame[0], particle.frame[1], particle.frame[2], particle.frame[3]);
          offset.set(particle.at[0], particle.at[1], particle.at[2]).multiplyScalar(particle.scale).applyQuaternion(frame);
          mesh2.position.set(particle.x + offset.x, particle.y + offset.y, particle.z + offset.z);
          turn.setFromEuler(euler.set(particle.rx, particle.ry, particle.rz));
          mesh2.quaternion.copy(frame).multiply(turn);
          mesh2.scale.set(particle.radius * particle.scale, (isCone(particle) ? particle.height : particle.radius) * particle.scale, particle.radius * particle.scale);
          mesh2.material.opacity = particle.opacity;
        }
        for (const [id, entry] of drawn) {
          if (entry.stamp === stamp) continue;
          park(entry);
          drawn.delete(id);
        }
        return pool.count;
      },
      dispose() {
        for (const entry of drawn.values()) park(entry);
        drawn.clear();
        for (const free of parked.values()) for (const mesh2 of free) mesh2.material.dispose();
        parked.clear();
        for (const geometry of geometries.values()) geometry.dispose();
        geometries.clear();
        group.removeFromParent();
      }
    };
  }

  // src/screen-overlay.ts
  var SHOWN_FIELDS = 6;
  var clamp5 = (value, min2, max2) => value < min2 ? min2 : value > max2 ? max2 : value;
  function layer(container, name, blend) {
    const element = container.ownerDocument.createElement("div");
    element.dataset.vfxOverlay = name;
    Object.assign(element.style, { position: "absolute", inset: "0", pointerEvents: "none", opacity: "0" });
    if (blend) element.style.mixBlendMode = blend;
    container.appendChild(element);
    return element;
  }
  function createScreenOverlay(container) {
    const flash2 = layer(container, "flash", "screen");
    flash2.style.background = "#fff";
    const white = layer(container, "white");
    const red = layer(container, "red");
    const sides = layer(container, "sides");
    const gas = layer(container, "gas");
    const elements = [flash2, white, red, sides, gas];
    const shown = new Float64Array(SHOWN_FIELDS).fill(Number.NaN);
    const isShown = (state) => {
      const same = shown[0] === state.flash && shown[1] === state.white && shown[2] === state.red && shown[3] === state.directionLeft && shown[4] === state.directionRight && shown[5] === state.gas;
      shown[0] = state.flash;
      shown[1] = state.white;
      shown[2] = state.red;
      shown[3] = state.directionLeft;
      shown[4] = state.directionRight;
      shown[5] = state.gas;
      return same;
    };
    return {
      update(state) {
        if (isShown(state)) return;
        flash2.style.opacity = clamp5(state.flash, 0, 1).toFixed(3);
        white.style.opacity = "1";
        white.style.background = `rgba(235,240,255,${clamp5(state.white, 0, 1).toFixed(2)})`;
        red.style.opacity = "1";
        red.style.background = `radial-gradient(ellipse at center, transparent 40%, rgba(170,16,12,${(clamp5(state.red, 0, 1) * 0.85).toFixed(2)}) 100%)`;
        sides.style.opacity = "1";
        sides.style.background = `linear-gradient(90deg, rgba(190,20,14,${(state.directionLeft * 0.8).toFixed(2)}) 0%, transparent 35%, transparent 65%, rgba(190,20,14,${(state.directionRight * 0.8).toFixed(2)}) 100%)`;
        gas.style.opacity = "1";
        gas.style.background = state.gas > 0.01 ? `rgba(90,130,40,${(state.gas * 0.55).toFixed(2)})` : "transparent";
      },
      dispose() {
        for (const element of elements) element.remove();
      }
    };
  }

  // src/shaders/shock.ts
  var SHELL_VERTEX = `varying vec3 vN;varying vec3 vV;void main(){vec4 wp=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-wp.xyz);gl_Position=projectionMatrix*viewMatrix*wp;}`;
  var SHELL_FRAGMENT = `uniform float uA;varying vec3 vN;varying vec3 vV;void main(){float f=1.-abs(dot(vN,vV));f=pow(f,5.);gl_FragColor=vec4(vec3(1.,.93,.82)*f*uA*.45,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
  var RING_VERTEX = `varying vec2 vU;void main(){vU=position.xz;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`;
  var RING_FRAGMENT = `uniform float uA;uniform float uW;uniform vec3 uC;varying vec2 vU;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){float r=length(vU);float b=smoothstep(1.,1.-uW,r)*smoothstep(1.-uW*3.5,1.-uW,r);float a=atan(vU.y,vU.x);float n=.7+.3*h(vec2(floor(a*14.),1.));gl_FragColor=vec4(uC,b*uA*n);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

  // src/shocks.ts
  var RING_HEIGHT = 0.05;
  function createShockLayer(THREE, pool) {
    const group = new THREE.Group();
    const shellGeometry = new THREE.SphereGeometry(1, 28, 18);
    const ringGeometry = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
    const pairs = [];
    function makePair() {
      const shellAlpha = { value: 0 };
      const ringAlpha = { value: 0 };
      const shellMaterial = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uA: shellAlpha }, vertexShader: SHELL_VERTEX, fragmentShader: SHELL_FRAGMENT });
      const ringMaterial = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uA: ringAlpha, uW: { value: 0.12 }, uC: { value: new THREE.Color(0.55, 0.5, 0.44) } },
        vertexShader: RING_VERTEX,
        fragmentShader: RING_FRAGMENT
      });
      const shell = new THREE.Mesh(shellGeometry, shellMaterial);
      shell.renderOrder = 4;
      const ring2 = new THREE.Mesh(ringGeometry, ringMaterial);
      ring2.renderOrder = 3;
      group.add(shell, ring2);
      return { shell, ring: ring2, shellAlpha, ringAlpha };
    }
    return {
      group,
      sync() {
        const shocks = pool.items;
        for (let index = 0; index < shocks.length; index++) {
          const pair = pairs[index] ?? (pairs[index] = makePair());
          const shock = shocks[index];
          pair.shell.visible = pair.ring.visible = true;
          pair.shell.position.set(shock.x, shock.y, shock.z);
          pair.shell.scale.setScalar(shock.shellScale);
          pair.shellAlpha.value = shock.shellAlpha;
          pair.ring.position.set(shock.x, RING_HEIGHT, shock.z);
          pair.ring.scale.setScalar(shock.ringScale);
          pair.ringAlpha.value = shock.ringAlpha;
        }
        for (let index = shocks.length; index < pairs.length; index++) pairs[index].shell.visible = pairs[index].ring.visible = false;
        return shocks.length;
      },
      dispose() {
        for (const pair of pairs) {
          ;
          pair.shell.material.dispose();
          pair.ring.material.dispose();
        }
        shellGeometry.dispose();
        ringGeometry.dispose();
      }
    };
  }

  // src/shaders/sprite.ts
  var SPRITE_VERTEX = `
uniform float uScale;
uniform float uHalfHeight;
attribute float size;
attribute float alpha;
attribute vec3 pcolor;
attribute vec4 cutA;
attribute vec4 cutB;
attribute vec4 cutC;
varying float vAlpha;
varying vec3 vColor;
varying vec4 vCutA;
varying vec4 vCutB;
varying vec4 vCutC;
varying vec3 vMiddle;
varying float vPixel;
varying float vSize;
void main() {
  vAlpha = alpha;
  vColor = pcolor;
  vCutA = cutA;
  vCutB = cutB;
  vCutC = cutC;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = min(size * uScale / max(0.1, -mv.z), 256.0);
  gl_Position = projectionMatrix * mv;
  ${KEEP_PAST_FAR}
  vSize = gl_PointSize;
  vMiddle = (modelMatrix * vec4(position, 1.0)).xyz;
  // metres one pixel spans at the sprite's depth: the lens's focal length in pixels is projectionMatrix[1][1] times half the drawing height
  vPixel = max(0.0, -mv.z) / max(1e-6, projectionMatrix[1][1] * uHalfHeight);
}`;
  var SPRITE_FRAGMENT = `
varying float vAlpha;
varying vec3 vColor;
varying vec4 vCutA;
varying vec4 vCutB;
varying vec4 vCutC;
varying vec3 vMiddle;
varying float vPixel;
varying float vSize;
void main() {
  // where this fragment of the square is in the world: the square faces the eye, across the view's right and up (rows of viewMatrix), point y going down
  vec2 off = (gl_PointCoord - vec2(0.5)) * vec2(1.0, -1.0) * vSize;
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 p = vMiddle + (right * off.x + up * off.y) * vPixel;
  if (dot(p, vCutA.xyz) < vCutA.w || dot(p, vCutB.xyz) < vCutB.w || dot(p, vCutC.xyz) < vCutC.w) discard;
  float d = length(gl_PointCoord - vec2(0.5)) * 2.0;
  float a = (1.0 - smoothstep(0.35, 1.0, d)) * vAlpha;
  if (a < 0.004) discard;
  gl_FragColor = vec4(vColor, a);
}`;

  // src/sprites.ts
  function drawPool(THREE, pool, additive, pointScale) {
    const geometry = new THREE.BufferGeometry();
    const attributes = [["position", pool.position, 3], ["pcolor", pool.color, 3], ["alpha", pool.alpha, 1], ["size", pool.size, 1], ["cutA", pool.cutA, 4], ["cutB", pool.cutB, 4], ["cutC", pool.cutC, 4]];
    const buffers = attributes.map(([name, array, size]) => {
      const attribute = new THREE.BufferAttribute(array, size).setUsage(THREE.DynamicDrawUsage);
      geometry.setAttribute(name, attribute);
      return attribute;
    });
    geometry.setDrawRange(0, 0);
    const halfHeight = { value: 360 };
    const material2 = new THREE.ShaderMaterial({
      uniforms: { uScale: { value: pointScale }, uHalfHeight: halfHeight },
      vertexShader: SPRITE_VERTEX,
      fragmentShader: SPRITE_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending
    });
    const points = new THREE.Points(geometry, material2);
    points.frustumCulled = false;
    points.name = additive ? "vfx-sprites-additive" : "vfx-sprites";
    points.renderOrder = additive ? 11 : 10;
    points.onBeforeRender = (renderer) => {
      halfHeight.value = (renderer.getRenderTarget()?.height ?? renderer.getContext().drawingBufferHeight) / 2;
    };
    return {
      points,
      sync() {
        geometry.setDrawRange(0, pool.drawCount);
        for (const buffer of buffers) buffer.needsUpdate = true;
        return pool.drawCount;
      },
      dispose() {
        geometry.dispose();
        material2.dispose();
      }
    };
  }
  function createSpriteLayer(THREE, system, pointScale) {
    const additive = drawPool(THREE, system.additive, true, pointScale);
    const normal = drawPool(THREE, system.normal, false, pointScale);
    return {
      additive: additive.points,
      normal: normal.points,
      sync: () => additive.sync() + normal.sync(),
      dispose() {
        additive.dispose();
        normal.dispose();
      }
    };
  }

  // src/shaders/workshop-sprite.ts
  var WORKSHOP_SPRITE_VERTEX = `attribute float size;attribute float alpha;attribute vec3 pcol;varying vec3 vC;varying float vA;uniform float uScale;
void main(){vC=pcol;vA=alpha;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(size*uScale/-mv.z,1.,512.);gl_Position=projectionMatrix*mv;${KEEP_PAST_FAR}}`;
  var WORKSHOP_SPRITE_FRAGMENT = `uniform float uSoft;varying vec3 vC;varying float vA;
void main(){vec2 d=gl_PointCoord-.5;float r=length(d)*2.;if(r>1.)discard;float a=mix(smoothstep(1.,.78,r),pow(1.-r,1.5),uSoft);gl_FragColor=vec4(vC,vA*a);}`;

  // src/workshop-layers.ts
  var DEBRIS_CAPACITY = 500;
  var DECAL_CAPACITY = 400;
  var RING_CAPACITY3 = 120;
  var RIPPLE_SEGMENTS = 12;
  var FADE_SECONDS2 = 0.5;
  var FIRE_LIGHT_COLOR = 16742954;
  var FIRE_LIGHT_DISTANCE = 14;
  var GLOSS_DRIED_AT = 0.85;
  var BROWN = 2758160;
  var GROUND_COLOR = 8947848;
  var FUEL_DRIED = 8947848;
  var clamp6 = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
  function spriteLayer(THREE, pool, additive, soft, scale) {
    const geometry = new THREE.BufferGeometry();
    const arrays = [["position", pool.position, 3], ["pcol", pool.color, 3], ["size", pool.size, 1], ["alpha", pool.alpha, 1]];
    const buffers = arrays.map(([name, array, size]) => {
      const attribute = new THREE.BufferAttribute(array, size).setUsage(THREE.DynamicDrawUsage);
      geometry.setAttribute(name, attribute);
      return attribute;
    });
    geometry.setDrawRange(0, 0);
    const material2 = new THREE.ShaderMaterial({
      uniforms: { uScale: { value: scale }, uSoft: { value: soft } },
      vertexShader: WORKSHOP_SPRITE_VERTEX,
      fragmentShader: WORKSHOP_SPRITE_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending
    });
    const points = new THREE.Points(geometry, material2);
    points.frustumCulled = false;
    points.renderOrder = additive ? 3 : 2;
    points.name = additive ? "workshop-add" : "workshop-normal";
    return {
      object: points,
      sync() {
        geometry.setDrawRange(0, pool.count);
        for (const buffer of buffers) buffer.needsUpdate = true;
        return pool.count > 0;
      },
      dispose() {
        geometry.dispose();
        material2.dispose();
      }
    };
  }
  function streakLayer(THREE, pool) {
    const geometry = new THREE.BufferGeometry();
    const position = new THREE.BufferAttribute(pool.segment, 3).setUsage(THREE.DynamicDrawUsage);
    const color = new THREE.BufferAttribute(pool.segmentColor, 3).setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute("position", position);
    geometry.setAttribute("color", color);
    geometry.setDrawRange(0, 0);
    const material2 = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const lines = new THREE.LineSegments(geometry, material2);
    lines.frustumCulled = false;
    lines.renderOrder = 4;
    lines.name = "workshop-streaks";
    return {
      object: lines,
      sync() {
        geometry.setDrawRange(0, pool.count * 2);
        position.needsUpdate = color.needsUpdate = true;
        return pool.count > 0;
      },
      dispose() {
        geometry.dispose();
        material2.dispose();
      }
    };
  }
  function rainLayer(THREE, rain) {
    const geometry = new THREE.BufferGeometry();
    const position = new THREE.BufferAttribute(rain.positions, 3).setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute("position", position);
    geometry.setDrawRange(0, 0);
    const material2 = new THREE.LineBasicMaterial({ color: 10466255, transparent: true, opacity: 0.35, depthWrite: false });
    const lines = new THREE.LineSegments(geometry, material2);
    lines.frustumCulled = false;
    lines.name = "workshop-rain";
    return {
      object: lines,
      sync() {
        const drawn = rain.on && rain.count > 0;
        lines.visible = drawn;
        geometry.setDrawRange(0, drawn ? rain.count * 2 : 0);
        position.needsUpdate = true;
        return drawn;
      },
      dispose() {
        geometry.dispose();
        material2.dispose();
      }
    };
  }
  var REST_STEP = 15e-4;
  var REST_TRIES = 8;
  var SAME_NORMAL = 0.9995;
  var restBox = () => ({ c: new Float64Array(3), axes: new Float64Array(9), half: new Float64Array(3), ext: new Float64Array(3) });
  function boxOf(piece, out) {
    const cx = Math.cos(piece.rx), sx = Math.sin(piece.rx), cy = Math.cos(piece.ry), sy = Math.sin(piece.ry), cz = Math.cos(piece.rz), sz = Math.sin(piece.rz);
    const a = out.axes;
    a[0] = cy * cz;
    a[1] = sx * sy * cz + cx * sz;
    a[2] = sx * sz - cx * sy * cz;
    a[3] = -cy * sz;
    a[4] = cx * cz - sx * sy * sz;
    a[5] = cx * sy * sz + sx * cz;
    a[6] = sy;
    a[7] = -sx * cy;
    a[8] = cx * cy;
    out.half[0] = piece.sx / 2;
    out.half[1] = piece.sy / 2;
    out.half[2] = piece.sz / 2;
    out.c[0] = piece.x;
    out.c[1] = piece.y;
    out.c[2] = piece.z;
    for (let w = 0; w < 3; w++) out.ext[w] = Math.abs(a[w]) * out.half[0] + Math.abs(a[3 + w]) * out.half[1] + Math.abs(a[6 + w]) * out.half[2];
  }
  function sharedPlane(a, b, push) {
    for (let w = 0; w < 3; w++) if (Math.abs(a.c[w] - b.c[w]) >= a.ext[w] + b.ext[w] + REST_STEP) return false;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const ax = a.axes[3 * i], ay = a.axes[3 * i + 1], az = a.axes[3 * i + 2];
      const dot = ax * b.axes[3 * j] + ay * b.axes[3 * j + 1] + az * b.axes[3 * j + 2];
      if (Math.abs(dot) < SAME_NORMAL) continue;
      const ca = ax * a.c[0] + ay * a.c[1] + az * a.c[2];
      const cb = ax * b.c[0] + ay * b.c[1] + az * b.c[2];
      for (let side = -1; side <= 1; side += 2) {
        if (Math.abs(ca + side * a.half[i] - (cb + side * b.half[j])) >= REST_STEP * 0.75) continue;
        push[0] = ax * side;
        push[1] = ay * side;
        push[2] = az * side;
        return true;
      }
    }
    return false;
  }
  function debrisLayer(THREE, pool) {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material2 = new THREE.MeshStandardMaterial({ color: 16777215, roughness: 0.45, metalness: 0.25, flatShading: true });
    const mesh2 = new THREE.InstancedMesh(geometry, material2, DEBRIS_CAPACITY);
    mesh2.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh2.frustumCulled = false;
    mesh2.name = "workshop-debris";
    const euler = new THREE.Euler();
    const quaternion = new THREE.Quaternion();
    const position = new THREE.Vector3();
    const scale = new THREE.Vector3();
    const matrix = new THREE.Matrix4();
    const colour = new THREE.Color();
    const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
    const offset = new Float64Array(DEBRIS_CAPACITY * 3);
    const settled = new Uint8Array(DEBRIS_CAPACITY);
    const boxes = Array.from({ length: DEBRIS_CAPACITY }, restBox);
    const push = new Float64Array(3);
    const settle = (index) => {
      const box = boxes[index];
      boxOf(pool.pieces[index], box);
      let dx = 0, dy = 0, dz = 0;
      for (let tries = 0; tries < REST_TRIES; tries++) {
        let clash = false;
        for (let other = 0; other < DEBRIS_CAPACITY && !clash; other++) {
          if (other === index || !settled[other]) continue;
          if (!sharedPlane(box, boxes[other], push)) continue;
          clash = true;
          const up = Math.abs(push[1]) > 0.7;
          const ux = up ? 0 : push[0], uy = up ? 1 : push[1], uz = up ? 0 : push[2];
          dx += ux * REST_STEP;
          dy += uy * REST_STEP;
          dz += uz * REST_STEP;
          box.c[0] = box.c[0] + ux * REST_STEP;
          box.c[1] = box.c[1] + uy * REST_STEP;
          box.c[2] = box.c[2] + uz * REST_STEP;
        }
        if (!clash) break;
      }
      offset[3 * index] = dx;
      offset[3 * index + 1] = dy;
      offset[3 * index + 2] = dz;
      settled[index] = 1;
    };
    for (let index = 0; index < DEBRIS_CAPACITY; index++) mesh2.setMatrixAt(index, hidden);
    mesh2.setColorAt(0, colour.setHex(16777215));
    return {
      object: mesh2,
      sync() {
        let drawn = false;
        for (let index = 0; index < DEBRIS_CAPACITY; index++) {
          const piece = pool.pieces[index];
          if (!piece.on || !piece.rest) settled[index] = 0;
          if (!piece.on) {
            mesh2.setMatrixAt(index, hidden);
            continue;
          }
          if (piece.rest && !settled[index]) settle(index);
          drawn = true;
          const shrink = Math.min(1, piece.life / FADE_SECONDS2);
          euler.set(piece.rx, piece.ry, piece.rz);
          quaternion.setFromEuler(euler);
          const off = piece.rest ? 3 * index : -1;
          matrix.compose(position.set(piece.x + (off >= 0 ? offset[off] : 0), piece.y + (off >= 0 ? offset[off + 1] : 0), piece.z + (off >= 0 ? offset[off + 2] : 0)), quaternion, scale.set(piece.sx * shrink, piece.sy * shrink, piece.sz * shrink));
          mesh2.setMatrixAt(index, matrix);
          mesh2.setColorAt(index, colour.setHex(piece.color));
        }
        mesh2.instanceMatrix.needsUpdate = true;
        if (mesh2.instanceColor) mesh2.instanceColor.needsUpdate = true;
        return drawn;
      },
      dispose() {
        geometry.dispose();
        material2.dispose();
      }
    };
  }
  function decalLook(decal2, colour, dryColour, brown, ground, index) {
    const grown = decal2.grow > 0 ? 1 - Math.pow(1 - Math.min(1, decal2.t / decal2.grow), 2.4) : 1;
    let sx = decal2.sx * grown;
    let sy = decal2.sy * grown;
    colour.setHex(decal2.color);
    let dried = false;
    const fluid = decal2.fluid;
    if (fluid) {
      const creep = fluid === "oil" ? 0.5 : fluid === "fuel" ? 0.7 : fluid === "bile" ? 0.25 : fluid === "water" ? 0.2 : 0.3;
      const age = decal2.t;
      if (decal2.dryTime > 0) {
        const k = clamp6((age - decal2.dryAt) / decal2.dryTime, 0, 1);
        if (decal2.dryColor >= 0) dryColour.setHex(decal2.dryColor);
        else dryColour.copy(colour).multiplyScalar(0.45).lerp(brown, 0.45);
        dried = k > GLOSS_DRIED_AT;
        const spread = dried ? 1 + creep : 1 + creep * (1 - Math.exp(-age / 6));
        sx *= dried ? spread : spread * (1 + 0.04 * Math.sin(age * 1.9 + index));
        sy *= dried ? spread : spread * (1 + 0.04 * Math.cos(age * 1.5 + index * 0.7));
        colour.lerp(dryColour, k);
      } else {
        const spread = 1 + creep * (1 - Math.exp(-age / 6));
        sx *= spread * (1 + 0.04 * Math.sin(age * 1.9 + index));
        sy *= spread * (1 + 0.04 * Math.cos(age * 1.5 + index * 0.7));
        if (fluid === "fuel" || fluid === "water") {
          const [wait, span] = fluid === "fuel" ? [6, 5] : [40, 20];
          const gone = clamp6((age - wait) / span, 0, 1);
          sx *= 1 - gone * 0.85;
          sy *= 1 - gone * 0.85;
          colour.lerp(ground.setHex(fluid === "fuel" ? FUEL_DRIED : GROUND_COLOR), gone * 0.8);
          if (gone >= 1) return null;
        }
      }
    }
    return { sx, sy, dried };
  }
  function decalLayer(THREE, pool) {
    const geometry = new THREE.CircleGeometry(0.5, RIPPLE_SEGMENTS);
    const positions = geometry.getAttribute("position");
    for (let index = 1; index < positions.count; index++) {
      const k = 0.72 + (index * 2654435761 >>> 0) / 4294967296 * 0.4;
      positions.setXY(index, positions.getX(index) * k, positions.getY(index) * k);
    }
    const wet = new THREE.MeshStandardMaterial({ color: 16777215, roughness: 0.1, metalness: 0.3, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    const dry = new THREE.MeshStandardMaterial({ color: 16777215, roughness: 1, metalness: 0, flatShading: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    const wetMesh = new THREE.InstancedMesh(geometry, wet, DECAL_CAPACITY);
    const dryMesh = new THREE.InstancedMesh(geometry, dry, DECAL_CAPACITY);
    const group = new THREE.Group();
    group.name = "workshop-decals";
    for (const mesh2 of [wetMesh, dryMesh]) {
      mesh2.frustumCulled = false;
      mesh2.renderOrder = 1;
      mesh2.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      group.add(mesh2);
    }
    const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
    const colour = new THREE.Color();
    const dryColour = new THREE.Color();
    const brown = new THREE.Color(BROWN);
    const ground = new THREE.Color();
    const normal = new THREE.Vector3();
    const forward = new THREE.Vector3(0, 0, 1);
    const turn = new THREE.Quaternion();
    const quaternion = new THREE.Quaternion();
    const position = new THREE.Vector3();
    const scale = new THREE.Vector3();
    const matrix = new THREE.Matrix4();
    wetMesh.setColorAt(0, colour.setHex(0));
    dryMesh.setColorAt(0, colour.setHex(0));
    for (let index = 0; index < DECAL_CAPACITY; index++) {
      wetMesh.setMatrixAt(index, hidden);
      dryMesh.setMatrixAt(index, hidden);
    }
    return {
      object: group,
      sync() {
        let drawn = false;
        for (let index = 0; index < DECAL_CAPACITY; index++) {
          const decal2 = pool.decals[index];
          wetMesh.setMatrixAt(index, hidden);
          dryMesh.setMatrixAt(index, hidden);
          if (!decal2.on || decal2.t < 0) continue;
          const look = decalLook(decal2, colour, dryColour, brown, ground, index);
          if (!look) continue;
          drawn = true;
          normal.set(decal2.normal[0], decal2.normal[1], decal2.normal[2]);
          quaternion.setFromUnitVectors(forward, normal);
          quaternion.multiply(turn.setFromAxisAngle(forward, index * 2.399963));
          const offset = 4e-3 + index % 40 * 4e-4;
          matrix.compose(position.set(decal2.x + normal.x * offset, decal2.y + normal.y * offset, decal2.z + normal.z * offset), quaternion, scale.set(look.sx, look.sy, 1));
          const mesh2 = look.dried ? dryMesh : wetMesh;
          mesh2.setMatrixAt(index, matrix);
          mesh2.setColorAt(index, colour);
        }
        for (const mesh2 of [wetMesh, dryMesh]) {
          mesh2.instanceMatrix.needsUpdate = true;
          if (mesh2.instanceColor) mesh2.instanceColor.needsUpdate = true;
        }
        return drawn;
      },
      dispose() {
        geometry.dispose();
        wet.dispose();
        dry.dispose();
      }
    };
  }
  function ringLayer(THREE, pool) {
    const geometry = new THREE.RingGeometry(0.86, 1, 40);
    const material2 = new THREE.MeshBasicMaterial({ color: 16777215, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true });
    const mesh2 = new THREE.InstancedMesh(geometry, material2, RING_CAPACITY3);
    mesh2.frustumCulled = false;
    mesh2.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh2.name = "workshop-rings";
    const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
    const colour = new THREE.Color();
    const normal = new THREE.Vector3();
    const forward = new THREE.Vector3(0, 0, 1);
    const quaternion = new THREE.Quaternion();
    const position = new THREE.Vector3();
    const scale = new THREE.Vector3();
    const matrix = new THREE.Matrix4();
    mesh2.setColorAt(0, colour.setHex(0));
    for (let index = 0; index < RING_CAPACITY3; index++) mesh2.setMatrixAt(index, hidden);
    return {
      object: mesh2,
      sync() {
        let drawn = false;
        for (let index = 0; index < RING_CAPACITY3; index++) {
          const ring2 = pool.rings[index];
          if (!ring2.on) {
            mesh2.setMatrixAt(index, hidden);
            continue;
          }
          drawn = true;
          const k = Math.min(1, ring2.t / ring2.duration);
          const radius = ring2.from + (ring2.to - ring2.from) * (1 - Math.pow(1 - k, 2));
          quaternion.setFromUnitVectors(forward, normal.set(ring2.normal[0], ring2.normal[1], ring2.normal[2]));
          matrix.compose(position.set(ring2.point[0], ring2.point[1], ring2.point[2]), quaternion, scale.set(radius, radius, 1));
          mesh2.setMatrixAt(index, matrix);
          mesh2.setColorAt(index, colour.setHex(ring2.color).multiplyScalar(ring2.hold ? ring2.hold : 1 - k));
        }
        mesh2.instanceMatrix.needsUpdate = true;
        if (mesh2.instanceColor) mesh2.instanceColor.needsUpdate = true;
        return drawn;
      },
      dispose() {
        geometry.dispose();
        material2.dispose();
      }
    };
  }
  function createWorkshopLayers(THREE, engine, pointScale, lightScale, budget) {
    const group = new THREE.Group();
    group.name = "workshop";
    const layers = [
      spriteLayer(THREE, engine.add, true, 1, pointScale),
      spriteLayer(THREE, engine.normal, false, 0.55, pointScale),
      streakLayer(THREE, engine.streaks),
      rainLayer(THREE, engine.rain),
      debrisLayer(THREE, engine.debris),
      decalLayer(THREE, engine.decals),
      ringLayer(THREE, engine.rings)
    ];
    for (const layer2 of layers) group.add(layer2.object);
    const meshes = createMeshLayer(THREE, engine.meshes);
    group.add(meshes.group);
    const lights = budget ? budgetedLights(engine, lightScale, budget) : legacyLights(THREE, engine, lightScale, group);
    return {
      group,
      sync() {
        let drawCalls = 0;
        for (const layer2 of layers) if (layer2.sync()) drawCalls++;
        drawCalls += meshes.sync();
        lights.sync();
        return drawCalls;
      },
      dispose() {
        for (const layer2 of layers) layer2.dispose();
        meshes.dispose();
        lights.dispose();
        group.clear();
      }
    };
  }
  function legacyLights(THREE, engine, lightScale, group) {
    const flashLights = engine.lights.lights.map(() => new THREE.PointLight(16760944, 0, 14));
    const fireLights = engine.lights.fire.map(() => new THREE.PointLight(FIRE_LIGHT_COLOR, 0, FIRE_LIGHT_DISTANCE));
    for (const light of [...flashLights, ...fireLights]) group.add(light);
    return {
      sync() {
        engine.lights.lights.forEach((source, index) => {
          const light = flashLights[index];
          light.position.set(source.x, source.y, source.z);
          light.color.setHex(source.color);
          light.distance = source.distance;
          light.intensity = source.intensity * lightScale;
        });
        engine.lights.fire.forEach((source, index) => {
          const light = fireLights[index];
          light.position.set(source.x, source.y, source.z);
          light.intensity = source.intensity * lightScale;
        });
      },
      dispose() {
      }
    };
  }
  function budgetedLights(engine, lightScale, budget) {
    const flash2 = engine.lights.lights.map(() => null);
    const fire = engine.lights.fire.map(() => null);
    return {
      sync() {
        engine.lights.lights.forEach((source, index) => {
          const request = { owner: "vfx.workshop", priority: LIGHT_PRIORITY.blast, urgent: true, color: source.color, intensity: source.intensity * lightScale, distance: source.distance, position: [source.x, source.y, source.z] };
          followEntry(budget, flash2, index, source, request);
        });
        engine.lights.fire.forEach((source, index) => {
          const request = { owner: "vfx.workshop", priority: LIGHT_PRIORITY.fire, color: FIRE_LIGHT_COLOR, intensity: source.intensity * lightScale, distance: FIRE_LIGHT_DISTANCE, position: [source.x, source.y, source.z] };
          followEntry(budget, fire, index, source, request);
        });
      },
      dispose() {
        for (const handle of [...flash2, ...fire]) handle?.release({ fadeMs: 0 });
      }
    };
  }

  // src/renderer.ts
  var LAB_LIGHT_DIRECTION = [-14, 26, 12];
  var SKY_COLOR = 7306386;
  var GROUND_COLOR2 = 2761759;
  var LOD_BANDS = { auto: null, near: 1, middle: 0.5, far: 0.2 };
  var QUALITY_LEVELS = { high: 0, medium: 1, low: 2 };
  var VFX_LAYERS2 = ["puffs", "sparks", "glows", "debris", "shock", "sprites"];
  var LAYER_PREFIX = "layer_";
  var SHAKE_REACH = 0.18;
  var SHAKE_FLOOR = 1e-3;
  function isWorld(value) {
    return typeof value === "object" && value !== null && "explosion" in value && typeof value.explosion === "function";
  }
  function mergeScreens(lab, workshop) {
    if (!workshop) return lab;
    const merged = { ...lab };
    for (const key of Object.keys(lab)) merged[key] = Math.max(lab[key], workshop[key]);
    return merged;
  }
  function prefersReducedMotion() {
    return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  function createVfxRenderer(THREE, options) {
    const reducedMotion = options.reducedMotion ?? prefersReducedMotion();
    const requested = options.vfx;
    const world = isWorld(requested) ? requested : createVfx({ profile: options.quality ?? "medium", reducedMotion, ...requested });
    const pools = world.pools();
    let anchors;
    const releaseAnchors = () => {
      if (!anchors) return;
      anchors.meshes[0]?.geometry.dispose();
      for (const mesh2 of anchors.meshes) mesh2.material.dispose();
      anchors = void 0;
    };
    const root = markKitOrigin(new THREE.Group(), { owner: "game-vfx-three", kind: "effect" });
    options.scene.add(root);
    const direction = new THREE.Vector3(...options.lightDirection ?? LAB_LIGHT_DIRECTION).normalize();
    const sky = hexToLinearRgb(SKY_COLOR);
    const ground = hexToLinearRgb(GROUND_COLOR2);
    const uniforms = {
      uLight: { value: direction },
      uSky: { value: new THREE.Vector3(sky[0] * 0.55, sky[1] * 0.55, sky[2] * 0.55) },
      uGround: { value: new THREE.Vector3(ground[0] * 0.6, ground[1] * 0.6, ground[2] * 0.6) },
      uGlowPos: { value: new THREE.Vector3() },
      uGlowCol: { value: new THREE.Vector3(1, 0.5, 0.2) },
      uGlowI: { value: 0 },
      uTime: { value: 0 }
    };
    const puffs = createPuffLayer(THREE, pools.puffs, uniforms, options.puffStyle ?? "faceted", options.puffLook);
    const sparks2 = createSparkLayer(THREE, pools.sparks);
    const glows = createGlowLayer(THREE, pools.glows);
    const rockGeometry = new THREE.DodecahedronGeometry(0.5, 0);
    const plateGeometry = new THREE.BoxGeometry(1, 1, 1);
    const chunks = createChunkLayer(THREE, pools.chunks, { rock: rockGeometry, plate: plateGeometry }, colorOfChunk);
    const shocks = createShockLayer(THREE, pools.shocks);
    const sprites = createSpriteLayer(THREE, world.sprites(), options.pointScale ?? 700);
    const lights = createLightLayer(THREE, pools.lights, options.lightScale ?? Math.PI, options.lights);
    const marks = createMarkLayer(THREE, { ground: pools.ground, ...world.hostGroundAt ? { heightAt: world.hostGroundAt } : {}, createCanvas: options.createCanvas, rockGeometry, plateGeometry, ...options.markLimits });
    root.add(puffs.mesh, sparks2.mesh, glows.mesh, chunks.rocks, chunks.plates, shocks.group, lights.group, sprites.additive, sprites.normal, marks.group);
    const stopMarks = world.onMarks((event) => marks.handle(event));
    const overlay = options.overlay ? createScreenOverlay(options.overlay) : void 0;
    let drawCalls = 0;
    let workshopLayers;
    let workshopEngine;
    const layerOn = /* @__PURE__ */ new Map();
    const layerObjects = () => ({
      puffs: [puffs.mesh],
      sparks: [sparks2.mesh],
      glows: [glows.mesh],
      debris: [chunks.rocks, chunks.plates],
      shock: [shocks.group],
      sprites: [sprites.additive, sprites.normal, ...workshopLayers ? [workshopLayers.group] : []]
    });
    const applyLayers = () => {
      for (const [id, objects] of Object.entries(layerObjects())) for (const object of objects) object.visible = layerOn.get(id) !== false;
    };
    const screenNow = () => mergeScreens(world.screen(), world.peekWorkshop()?.screen);
    let clock = 0;
    const lastDrawn = { puffs: 0, sparks: 0, glows: 0, chunks: 0, shocks: 0, sprites: 0 };
    function followCamera() {
      const position = options.camera.position;
      world.setCamera([position.x, position.y, position.z]);
    }
    function attachWorkshopLayers() {
      const engine = world.peekWorkshop();
      if (!engine || engine === workshopEngine) return;
      workshopLayers?.dispose();
      if (workshopLayers) root.remove(workshopLayers.group);
      workshopEngine = engine;
      workshopLayers = createWorkshopLayers(THREE, engine, options.pointScale ?? 700, 1, options.lights);
      root.add(workshopLayers.group);
      applyLayers();
    }
    function syncAll() {
      lastDrawn.puffs = puffs.sync();
      lastDrawn.sparks = sparks2.sync();
      lastDrawn.glows = glows.sync();
      lastDrawn.chunks = chunks.sync();
      lastDrawn.shocks = shocks.sync();
      lastDrawn.sprites = sprites.sync();
      lights.sync();
      attachWorkshopLayers();
      const workshopCalls = workshopLayers?.sync() ?? 0;
      const glow = pools.lights.glow;
      uniforms.uGlowPos.value.set(glow.x, glow.y, glow.z);
      uniforms.uGlowCol.value.set(glow.color[0], glow.color[1], glow.color[2]);
      uniforms.uGlowI.value = glow.intensity;
      drawCalls = Number(lastDrawn.puffs > 0) + Number(lastDrawn.sparks > 0) + Number(lastDrawn.glows > 0) + Number(chunks.rocks.count > 0) + Number(chunks.plates.count > 0) + Number(sprites.additive.geometry.drawRange.count > 0) + Number(sprites.normal.geometry.drawRange.count > 0) + lastDrawn.shocks * 2 + marks.count() + workshopCalls;
    }
    return {
      root,
      world,
      play(request) {
        followCamera();
        const explosion = world.explosion(request.effect, request.point, {
          ...request.direction ? { direction: request.direction } : {},
          ...request.seed !== void 0 ? { seed: request.seed } : {},
          ...request.scale !== void 0 ? { scale: request.scale } : {}
        });
        if (explosion !== null) return explosion;
        return world.play(request.effect, request.point, {
          ...request.direction ? { direction: request.direction } : {},
          ...request.normal ? { normal: request.normal } : {},
          ...request.orientation ? { orientation: request.orientation } : {},
          ...request.seed !== void 0 ? { seed: request.seed } : {},
          ...request.param !== void 0 ? { param: request.param } : {},
          ...request.values ? { values: request.values } : {},
          ...request.track ? { track: request.track } : {}
        });
      },
      stop: (handle) => world.stop(handle),
      // a module's closed space (a shut car's cabin): the world's smoke, dust and steam go round it
      enclose: (id, enclosure) => world.enclose(id, enclosure),
      configure(settings) {
        const band = settings.lod_band;
        if (typeof band === "string" && band in LOD_BANDS) world.forceLod(LOD_BANDS[band] ?? null);
        const quality = settings.quality;
        if (typeof quality === "string" && quality in QUALITY_LEVELS) world.workshop().setQuality(QUALITY_LEVELS[quality] ?? 0);
        let layersChanged = false;
        for (const [key, value] of Object.entries(settings)) {
          if (!key.startsWith(LAYER_PREFIX) || typeof value !== "boolean") continue;
          layerOn.set(key.slice(LAYER_PREFIX.length), value);
          layersChanged = true;
        }
        if (layersChanged) applyLayers();
      },
      catalog: () => [...world.catalog(), ...world.effectIds()],
      update(dt) {
        clock += dt;
        uniforms.uTime.value = clock;
        followCamera();
        world.update(dt);
        marks.update(dt);
        syncAll();
        overlay?.update(screenNow());
      },
      present() {
        if (!world.follow()) return;
        lights.sync();
        workshopLayers?.sync();
      },
      warmUpProbes() {
        releaseAnchors();
        marks.prepare();
        world.workshop();
        attachWorkshopLayers();
        const meshes = createMeshLayerProbes(THREE);
        for (const mesh2 of meshes) mesh2.frustumCulled = false;
        const group = new THREE.Group();
        group.add(...meshes, ...marks.probes());
        anchors = { meshes, group };
        return { group, dispose: () => {
        } };
      },
      applyCamera() {
        const shake = screenNow().shake;
        if (reducedMotion || !(shake > SHAKE_FLOOR)) return () => {
        };
        const camera2 = options.camera;
        const base = camera2.position.clone();
        const reach = shake * SHAKE_REACH;
        camera2.position.x += Math.sin(clock * 71) * reach;
        camera2.position.y += Math.sin(clock * 53 + 1) * reach * 0.7;
        camera2.position.z += Math.sin(clock * 67 + 2) * reach;
        return () => camera2.position.copy(base);
      },
      stats() {
        const { lastBlast, ...counters } = world.stats();
        return { ...counters, last_puffs: lastBlast.puffs, last_sparks: lastBlast.sparks, last_chunks: lastBlast.chunks, last_lights: lastBlast.lights, drawCalls };
      },
      screen: screenNow,
      dispose() {
        releaseAnchors();
        stopMarks();
        overlay?.dispose();
        workshopLayers?.dispose();
        for (const layer2 of [puffs, sparks2, glows, chunks, shocks, lights, marks, sprites]) layer2.dispose();
        rockGeometry.dispose();
        plateGeometry.dispose();
        options.scene.remove(root);
      }
    };
  }

  // src/bench/text.ts
  var benchTexts = {
    en: {
      module: "Effects",
      controls: { effect: "Effect", variant: "Variant", replay: "Replay", auto_repeat: "Auto replay", distance: "Distance", lod_band: "LOD band", quality: "Quality" },
      lod: { auto: "Auto", near: "Near", middle: "Middle", far: "Far" },
      quality: { high: "High", medium: "Medium", low: "Low" },
      layers: { puffs: "Smoke and fire", sparks: "Sparks", glows: "Glows", debris: "Debris", shock: "Shock wave", sprites: "Droplets and recipes" },
      metrics: { puffs: "Puffs", sparks: "Sparks", debris: "Debris", lights: "Lights", budget_particles: "Particles of the effect", lod: "LOD scale", phase: "Time since replay", blast_time: "Time since the blast" },
      sheet: { explosion: "Explosion", lethal: "Lethal radius", injury: "Injury radius", radius: "Fireball", fireballs: "Fireballs", particles: "Particles", scale: "Scale" },
      none: "None"
    },
    "pt-BR": {
      module: "Efeitos",
      controls: { effect: "Efeito", variant: "Variante", replay: "Repetir", auto_repeat: "Repeti\xE7\xE3o autom\xE1tica", distance: "Dist\xE2ncia", lod_band: "Faixa de LOD", quality: "Qualidade" },
      lod: { auto: "Autom\xE1tico", near: "Perto", middle: "Meio", far: "Longe" },
      quality: { high: "Alta", medium: "M\xE9dia", low: "Baixa" },
      layers: { puffs: "Fuma\xE7a e fogo", sparks: "Fa\xEDscas", glows: "Brilhos", debris: "Destro\xE7os", shock: "Onda de choque", sprites: "Gotas e receitas" },
      metrics: { puffs: "Nuvens", sparks: "Fa\xEDscas", debris: "Destro\xE7os", lights: "Luzes", budget_particles: "Part\xEDculas do efeito", lod: "Escala de LOD", phase: "Tempo desde a repeti\xE7\xE3o", blast_time: "Tempo desde a explos\xE3o" },
      sheet: { explosion: "Explos\xE3o", lethal: "Raio letal", injury: "Raio de ferimento", radius: "Bola de fogo", fireballs: "Bolas de fogo", particles: "Part\xEDculas", scale: "Escala" },
      none: "Nenhuma"
    }
  };
  var benchText = (locale) => benchTexts[locale] ?? benchTexts.en;

  // src/bench/module.ts
  var DEFAULT_EFFECT = "m67";
  var FALLBACK_EXPLOSION = "generic";
  var NO_VARIANT = "none";
  var BLAST_POINT = [0, 0.1, 0];
  var DEFAULT_DISTANCE = 14;
  var DEFAULT_REPEAT_SECONDS = 4;
  var LIGHT_BUDGET = EVENT_BUDGET.blastLights + EVENT_BUDGET.fireLights;
  var SEGMENT_COLORS = ["#ffb347", "#ff7a2a", "#8a8f98", "#5c6370"];
  var TEAMS = [
    "creatures",
    "weapons",
    "destruction",
    "world",
    "vehicles",
    "screen"
  ];
  var LAYER_ID = "show_";
  var humanize = (id) => id.replace(/_/g, " ");
  var eyeFor = (distance) => [
    distance * 0.6,
    distance * 0.35 + 1.4,
    distance * 0.8
  ];
  function timelineOf(explosion, recipe, metric) {
    if (explosion) {
      const flash2 = explosion.flash.life ?? 0.2;
      const smoke = Math.max(explosion.smoke.life, 1);
      return {
        segments: [
          { name: "flash", start: 0, end: flash2, color: SEGMENT_COLORS[0] },
          {
            name: "fireball",
            start: 0,
            end: Math.min(smoke, 2.4),
            color: SEGMENT_COLORS[1]
          },
          { name: "smoke", start: 0.4, end: smoke, color: SEGMENT_COLORS[2] }
        ],
        ticks: Array.from({ length: Math.ceil(smoke) }, (_, index) => index + 1),
        metric
      };
    }
    const span = recipe?.loop && recipe.loop > 0 ? recipe.loop : 4;
    return {
      segments: [
        { name: recipe?.id ?? "", start: 0, end: span, color: SEGMENT_COLORS[1] }
      ],
      ticks: Array.from({ length: Math.floor(span) }, (_, index) => index + 1),
      metric
    };
  }
  function createVfxTestModule(options = {}) {
    const locale = options.locale ?? "en";
    const recipes = options.effects ?? GAME_EFFECTS;
    const explosions = options.explosions ?? EXPLOSIONS;
    const text = benchText(locale);
    const strings = resolveStrings(locale);
    const effectOptions = () => [
      ...Object.keys(explosions).filter((id) => id !== FALLBACK_EXPLOSION).map((id) => ({
        id,
        name: humanize(id),
        group: strings.groups.explosions ?? text.sheet.explosion
      })),
      // an id the explosions already use is the explosion's: the sink tries the explosions first, so the recipe of the same name could not be reached
      ...TEAMS.flatMap(
        (team) => Object.values(recipes).filter((def) => def.team === team && !(def.id in explosions)).map((def) => ({
          id: def.id,
          name: strings.effects[def.id]?.name ?? humanize(def.id),
          group: strings.groups[def.team] ?? def.team
        }))
      )
    ];
    const sheetFor = (id) => {
      const explosion = explosions[id];
      if (explosion) {
        return {
          kicker: strings.groups.explosions ?? text.sheet.explosion,
          title: humanize(id),
          facts: [
            { label: text.sheet.lethal, value: `${explosion.lethal} m` },
            { label: text.sheet.injury, value: `${explosion.injury} m` },
            { label: text.sheet.radius, value: `${explosion.visualRadius} m` },
            { label: text.sheet.fireballs, value: String(explosion.fireballs) },
            {
              label: text.sheet.particles,
              value: `${estimateCost(explosion)} / ${EVENT_BUDGET.particles}`
            }
          ],
          timeline: timelineOf(explosion, void 0, "blast_time")
        };
      }
      const recipe = recipes[id];
      const words = strings.effects[id];
      const labels = strings.sheet;
      return {
        kicker: recipe ? strings.groups[recipe.team] ?? recipe.team : void 0,
        title: words?.name ?? humanize(id),
        ...words ? { body: words.short } : {},
        facts: words ? [{ label: labels.budget, value: `${words.cost} \xB7 ${words.costNote}` }] : [],
        steps: words ? [
          { at: labels.when, text: words.when },
          { at: labels.look, text: words.look },
          { at: labels.budget, text: words.budget },
          { at: labels.network, text: words.network }
        ] : [],
        timeline: timelineOf(void 0, recipe, "phase")
      };
    };
    const controls = () => [
      {
        kind: "choice",
        id: "effect",
        name: text.controls.effect,
        options: effectOptions(),
        default: DEFAULT_EFFECT in explosions ? DEFAULT_EFFECT : effectOptions()[0].id
      },
      {
        kind: "choice",
        id: "variant",
        name: text.controls.variant,
        options: [{ id: NO_VARIANT, name: text.none }],
        default: NO_VARIANT,
        hidden: true
      },
      { kind: "action", id: "replay", name: text.controls.replay },
      {
        kind: "boolean",
        id: "auto_repeat",
        name: text.controls.auto_repeat,
        default: false
      },
      {
        kind: "number",
        id: "distance",
        name: text.controls.distance,
        min: 4,
        max: 120,
        step: 1,
        unit: "m",
        default: DEFAULT_DISTANCE
      },
      {
        kind: "choice",
        id: "lod_band",
        name: text.controls.lod_band,
        options: ["auto", "near", "middle", "far"].map((id) => ({
          id,
          name: text.lod[id]
        })),
        default: "auto"
      },
      {
        kind: "choice",
        id: "quality",
        name: text.controls.quality,
        options: ["high", "medium", "low"].map((id) => ({
          id,
          name: text.quality[id]
        })),
        default: "high"
      }
    ];
    const layers = () => VFX_LAYERS2.map((id) => ({ id: `${LAYER_ID}${id}`, name: text.layers[id] }));
    let read = () => ({ stats: {}, phase: 0, budget: 0 });
    const metrics = () => [
      {
        id: "puffs",
        name: text.metrics.puffs,
        digits: 0,
        read: () => read().stats.puffs ?? 0
      },
      {
        id: "sparks",
        name: text.metrics.sparks,
        digits: 0,
        read: () => read().stats.sparks ?? 0
      },
      {
        id: "debris",
        name: text.metrics.debris,
        digits: 0,
        max: EVENT_BUDGET.debris,
        read: () => read().stats.chunks ?? 0
      },
      {
        id: "lights",
        name: text.metrics.lights,
        digits: 0,
        max: LIGHT_BUDGET,
        read: () => (read().stats.blastLights ?? 0) + (read().stats.fireLights ?? 0)
      },
      {
        id: "budget_particles",
        name: text.metrics.budget_particles,
        digits: 0,
        max: EVENT_BUDGET.particles,
        read: () => read().budget
      },
      {
        id: "lod",
        name: text.metrics.lod,
        digits: 2,
        read: () => read().stats.lod ?? 1
      },
      {
        id: "phase",
        name: text.metrics.phase,
        unit: "s",
        digits: 2,
        read: () => read().phase
      },
      {
        id: "blast_time",
        name: text.metrics.blast_time,
        unit: "s",
        digits: 2,
        read: () => Math.max(0, read().stats.blastTime ?? 0)
      }
    ];
    return {
      id: "vfx",
      name: text.module,
      ground: { surface: "dirt" },
      group: "effects",
      items: () => [],
      controls,
      layers,
      metrics,
      // opening the effects area puts the camera at the bench view (the initial distance does not move it: that would take the player's view on load)
      area: () => ({
        placements: [],
        view: { eye: eyeFor(DEFAULT_DISTANCE), target: [0, 1.2, 0] }
      }),
      attach(host) {
        const bench = host.bench;
        let own;
        let sink = host.effects;
        if (!sink) {
          own = createVfxRenderer(host.THREE, {
            scene: host.scene,
            camera: host.camera
          });
          sink = own;
        }
        const effects = sink;
        let effect = "m67";
        let variant = NO_VARIANT;
        let distance = DEFAULT_DISTANCE;
        let auto = false;
        let phase = 0;
        let handle = null;
        let sinceRepeat = 0;
        let live = false;
        read = () => {
          const def = explosions[effect];
          const recipe = recipes[effect];
          const budget = def ? estimateCost(def) : recipe?.budget.particles ?? 0;
          return { stats: effects.stats?.() ?? {}, phase, budget };
        };
        function replay() {
          if (handle !== null) effects.stop(handle);
          phase = 0;
          sinceRepeat = 0;
          handle = effects.play({
            effect,
            point: [BLAST_POINT[0], BLAST_POINT[1], BLAST_POINT[2]],
            direction: [1, 0.2, 0.4],
            normal: [0, 1, 0],
            ...variant !== NO_VARIANT && recipes[effect]?.params?.options.includes(variant) ? { param: variant } : {}
          });
        }
        function choose(id) {
          effect = id;
          const params = recipes[id]?.params;
          variant = params ? params.options[params.default] ?? params.options[0] ?? NO_VARIANT : NO_VARIANT;
          bench?.patch(
            "variant",
            params ? {
              hidden: false,
              options: params.options.map((option) => ({
                id: option,
                name: option
              })),
              value: variant
            } : {
              hidden: true,
              options: [{ id: NO_VARIANT, name: text.none }],
              value: NO_VARIANT
            }
          );
          bench?.sheet?.(sheetFor(id));
          if (live) replay();
        }
        function look() {
          const eye = eyeFor(distance);
          bench?.look(eye, [0, 1.2, 0]);
        }
        const apply = (change) => {
          if (change.kind === "layer")
            effects.configure?.({
              [`layer_${change.id.slice(LAYER_ID.length)}`]: change.on
            });
          else if (change.kind === "action") {
            if (change.id === "replay") replay();
          } else if (change.id === "effect" && typeof change.value === "string")
            choose(change.value);
          else if (change.id === "variant" && typeof change.value === "string") {
            variant = change.value;
            if (live && recipes[effect]?.params) replay();
          } else if (change.id === "auto_repeat") auto = change.value === true;
          else if (change.id === "distance" && typeof change.value === "number") {
            distance = change.value;
            look();
          } else if (change.id === "lod_band" || change.id === "quality")
            effects.configure?.({ [change.id]: change.value });
        };
        const offChange = bench?.onChange(apply);
        const offFrame = host.onFrame((dt) => {
          live = true;
          phase += dt;
          sinceRepeat += dt;
          own?.update(dt);
          if (auto && sinceRepeat >= (options.repeatSeconds ?? DEFAULT_REPEAT_SECONDS))
            replay();
        });
        return () => {
          offChange?.();
          offFrame();
          if (handle !== null) effects.stop(handle);
          bench?.sheet?.(null);
          own?.dispose();
          read = () => ({ stats: {}, phase: 0, budget: 0 });
        };
      }
    };
  }

  // src/ground-patch.ts
  var DEFAULT_TEXTURE_METRES = 17;
  function createGroundPatch(THREE, options) {
    const field = options.field;
    const metres = options.textureMetres ?? DEFAULT_TEXTURE_METRES;
    const geometry = new THREE.PlaneGeometry(field.size, field.size, field.segments, field.segments).rotateX(-Math.PI / 2);
    const position = geometry.attributes.position;
    const uv = geometry.attributes.uv;
    for (let index = 0; index < position.count; index++) uv.setXY(index, position.getX(index) / metres, position.getZ(index) / metres);
    const material2 = options.material ?? new THREE.MeshStandardMaterial({ color: 2829359, roughness: 0.93, flatShading: true });
    const mesh2 = new THREE.Mesh(geometry, material2);
    mesh2.receiveShadow = true;
    let version = -1;
    function sync() {
      if (field.version === version) return false;
      version = field.version;
      for (let index = 0; index < position.count; index++) position.setY(index, field.heights[index]);
      position.needsUpdate = true;
      geometry.computeBoundingSphere();
      return true;
    }
    return {
      mesh: mesh2,
      sync,
      dispose() {
        geometry.dispose();
        if (!options.material) material2.dispose();
      }
    };
  }

  // src/shaders/water.ts
  var NOISE = `float wHash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float wNoise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wHash(i),wHash(i+vec2(1.,0.)),f.x),mix(wHash(i+vec2(0.,1.)),wHash(i+vec2(1.,1.)),f.x),f.y);}`;
  var OUTPUT = `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>`;
  var WATER_SURFACE_VERTEX = `attribute vec4 aP;attribute vec3 aD;varying vec2 vU;varying vec3 vD;
void main(){vU=position.xz;vD=aD;vec3 w=vec3(aP.x+position.x*aP.w,aP.y+0.012,aP.z+position.z*aP.w);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
  var WATER_SURFACE_FRAGMENT = `uniform vec3 uFoam;varying vec2 vU;varying vec3 vD;${NOISE}
void main(){float r=length(vU);if(r>1.)discard;float a=atan(vU.y,vU.x);float kind=vD.y;float s=vD.z;float m;
if(kind>2.5){float n=wNoise(vU*7.+s*13.)*.6+wNoise(vU*19.-s*7.)*.4;m=smoothstep(1.,.55,r)*smoothstep(.25,.6,n);}
else{float w=kind>1.5?.16:kind>.5?.05:.09;float band=smoothstep(1.,1.-w,r)*smoothstep(1.-w*3.,1.-w,r);float broken=kind>.5?1.:.65+.35*wNoise(vec2(a*5.+s*20.,s));m=band*broken;}
float alpha=m*vD.x;if(alpha<.004)discard;gl_FragColor=vec4(uFoam,alpha);${OUTPUT}
}`;
  var WATER_SPRITE_VERTEX = `attribute vec4 aP;attribute vec3 aD;varying vec2 vU;varying vec3 vD;
void main(){vU=position.xy;vD=aD;vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);vec3 up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
vec3 w=aP.xyz+(right*position.x+up*position.y)*aP.w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
  var WATER_SPRITE_FRAGMENT = `uniform vec3 uFoam;uniform vec3 uDeep;varying vec2 vU;varying vec3 vD;${NOISE}
void main(){float r=length(vU);if(r>1.)discard;float kind=vD.y;float m;vec3 c=uFoam;
if(kind>1.5){m=exp(-r*r*3.)*(.75+.25*wNoise(vU*3.+vD.z*9.));}
else if(kind>.5){m=smoothstep(.55,.85,r)*smoothstep(1.,.88,r)+.25*smoothstep(.5,.2,length(vU-vec2(-.3,.3)));c=mix(uDeep,uFoam,.8);}
else{m=smoothstep(1.,.6,r);c=mix(uDeep,uFoam,.55+.45*smoothstep(.2,.8,1.-length(vU-vec2(-.3,.35))));}
float alpha=m*vD.x;if(alpha<.004)discard;gl_FragColor=vec4(c,alpha);${OUTPUT}
}`;
  var WATER_COLUMN_VERTEX = `attribute vec4 aP;attribute vec4 aD;attribute vec2 aK;varying float vY;varying float vA;varying vec2 vK;varying float vF;${NOISE}
void main(){vY=position.y;float ang=atan(position.z,position.x);vK=aK;
float dome=aK.x;float s=aK.y;float h=position.y;
float jag=.8+.4*wNoise(vec2(ang*3.+s*17.,h*4.+s));
float flare=dome>.5?1.:(.55+.9*h*h)*jag;
vec3 p=vec3(position.x*aP.w*flare,position.y*aD.x,position.z*aP.w*flare);
p.x+=aD.z*aD.x*h*h;p.z+=aD.w*aD.x*h*h;
vec3 w=aP.xyz+p;vec3 n=normalize(vec3(position.x,dome>.5?position.y:.25,position.z));
vec3 v=normalize(cameraPosition-w);vF=abs(dot(n,v));
vA=aD.y;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
  var WATER_COLUMN_FRAGMENT = `uniform vec3 uFoam;uniform vec3 uDeep;varying float vY;varying float vA;varying vec2 vK;varying float vF;${NOISE}
void main(){float dome=vK.x;float s=vK.y;
float streak=wNoise(vec2(gl_FragCoord.x*.05+s*31.,vY*6.+s));
float body=dome>.5?mix(.95,.5,vY)*(.6+.4*(1.-vF)):(1.-smoothstep(.55,1.,vY))*(.45+.55*streak)*(.55+.45*(1.-vF*.6));
vec3 c=mix(uDeep,uFoam,dome>.5?.8:.65+.35*vY);float alpha=body*vA;if(alpha<.004)discard;gl_FragColor=vec4(c,alpha);${OUTPUT}
}`;

  // src/water-layer.ts
  var SURFACE_RIPPLE = 0;
  var SURFACE_FOAM = 3;
  var SPRITE_DROP = 0;
  var SPRITE_BUBBLE = 1;
  var SPRITE_MIST = 2;
  function makeBatch(THREE, base, material2, sizes, capacity) {
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.setAttribute("position", base.getAttribute("position"));
    if (base.index) geometry.setIndex(base.index);
    const names = ["aP", "aD", "aK"];
    const arrays = sizes.map((size) => new Float32Array(Math.max(1, capacity) * size));
    const attributes = sizes.map((size, index) => {
      const attribute = new THREE.InstancedBufferAttribute(arrays[index], size).setUsage(THREE.DynamicDrawUsage);
      geometry.setAttribute(names[index], attribute);
      return attribute;
    });
    geometry.instanceCount = 0;
    base.dispose();
    const mesh2 = new THREE.Mesh(geometry, material2);
    mesh2.frustumCulled = false;
    return { mesh: mesh2, geometry, attributes, arrays };
  }
  function material(THREE, vertexShader, fragmentShader, uniforms) {
    return new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false });
  }
  function quad(THREE, flat) {
    const geometry = new THREE.InstancedBufferGeometry();
    const corners = flat ? [-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1] : [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0];
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(corners, 3));
    geometry.setIndex(flat ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]);
    return geometry;
  }
  var put4 = (array, index, a, b, c, d) => {
    array[index * 4] = a;
    array[index * 4 + 1] = b;
    array[index * 4 + 2] = c;
    array[index * 4 + 3] = d;
  };
  var put3 = (array, index, a, b, c) => {
    array[index * 3] = a;
    array[index * 3 + 1] = b;
    array[index * 3 + 2] = c;
  };
  var put2 = (array, index, a, b) => {
    array[index * 2] = a;
    array[index * 2 + 1] = b;
  };
  function finish(batch, count) {
    batch.geometry.instanceCount = count;
    for (const attribute of batch.attributes) attribute.needsUpdate = true;
    return count;
  }
  function createWaterEffectsLayer(THREE, effects, options = {}) {
    const foam = options.foam ?? [0.86, 0.9, 0.92];
    const deep = options.deep ?? [0.42, 0.55, 0.6];
    const dropScale = options.dropScale ?? 2.5;
    const uniforms = { uFoam: { value: new THREE.Vector3(...foam) }, uDeep: { value: new THREE.Vector3(...deep) } };
    const { limits } = effects;
    const surface = makeBatch(THREE, quad(THREE, true), material(THREE, WATER_SURFACE_VERTEX, WATER_SURFACE_FRAGMENT, uniforms), [4, 3], limits.rings + limits.foam);
    const sprites = makeBatch(THREE, quad(THREE, false), material(THREE, WATER_SPRITE_VERTEX, WATER_SPRITE_FRAGMENT, uniforms), [4, 3], limits.drops + limits.bubbles + limits.mist);
    const cylinder = new THREE.CylinderGeometry(1, 1, 1, 14, 6, true).translate(0, 0.5, 0);
    const columns = makeBatch(THREE, cylinder, material(THREE, WATER_COLUMN_VERTEX, WATER_COLUMN_FRAGMENT, uniforms), [4, 4, 2], limits.columns);
    const hemisphere = new THREE.SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const domes = makeBatch(THREE, hemisphere, material(THREE, WATER_COLUMN_VERTEX, WATER_COLUMN_FRAGMENT, uniforms), [4, 4, 2], limits.columns);
    columns.mesh.material.side = THREE.DoubleSide;
    surface.mesh.renderOrder = 2;
    domes.mesh.renderOrder = 3;
    columns.mesh.renderOrder = 4;
    sprites.mesh.renderOrder = 5;
    const group = markKitOrigin(new THREE.Group(), { owner: "game-vfx-three", kind: "effect" });
    group.name = "water-effects";
    for (const batch of [surface, sprites, columns, domes]) {
      batch.mesh.name = "water-effects-batch";
      group.add(batch.mesh);
    }
    const syncSurface = () => {
      const [p, d] = surface.arrays;
      let n = 0;
      for (const ring2 of effects.rings) {
        if (ring2.alpha <= 4e-3) continue;
        put4(p, n, ring2.x, ring2.y, ring2.z, ring2.radius);
        put3(d, n++, ring2.alpha, ring2.kind === 0 ? SURFACE_RIPPLE : ring2.kind, (ring2.x * 7.13 + ring2.z * 3.71) % 1);
      }
      for (const patch of effects.foam) {
        put4(p, n, patch.x, patch.y, patch.z, patch.radius);
        put3(d, n++, patch.alpha, SURFACE_FOAM, (patch.x * 5.3 + patch.z * 9.1) % 1);
      }
      return finish(surface, n);
    };
    const syncSprites = () => {
      const [p, d] = sprites.arrays;
      let n = 0;
      for (const drop of effects.drops) {
        put4(p, n, drop.x, drop.y, drop.z, drop.size * dropScale);
        put3(d, n++, 0.85, SPRITE_DROP, 0);
      }
      for (const bubble of effects.bubbles) {
        if (bubble.alpha <= 4e-3) continue;
        put4(p, n, bubble.x, bubble.y, bubble.z, bubble.size);
        put3(d, n++, bubble.alpha, SPRITE_BUBBLE, 0);
      }
      for (const mist of effects.mist) {
        put4(p, n, mist.x, mist.y, mist.z, mist.size);
        put3(d, n++, mist.alpha, SPRITE_MIST, mist.x * 3.3 % 1);
      }
      return finish(sprites, n);
    };
    const syncColumns = (batch, dome) => {
      const [p, d, k] = batch.arrays;
      let n = 0;
      for (const column of effects.columns) {
        if (column.dome !== dome || column.alpha <= 4e-3 || column.height <= 5e-3) continue;
        put4(p, n, column.x, column.y, column.z, column.radius);
        put4(d, n, column.height, column.alpha, column.tiltX, column.tiltZ);
        put2(k, n++, dome ? 1 : 0, Math.abs(column.x * 1.7 + column.z * 2.3) % 1);
      }
      return finish(batch, n);
    };
    return {
      group,
      sync: () => syncSurface() + syncSprites() + syncColumns(columns, false) + syncColumns(domes, true),
      dispose() {
        for (const batch of [surface, sprites, columns, domes]) {
          batch.geometry.dispose();
          batch.mesh.material.dispose();
        }
        group.removeFromParent();
      }
    };
  }
  return __toCommonJS(index_exports);
})();
