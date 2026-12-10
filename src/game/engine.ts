// Plain TS roguelike engine: logic + isometric canvas rendering.
import potionSrc from "@/assets/itens/sprite-potion.webp";
import heartItemSrc from "@/assets/itens/sprite-heart.webp";
import swordItemSrc from "@/assets/characters/Jeff/Itens/sprite-sword.webp";
import scytheItemSrc from "@/assets/characters/Kaya/Itens/sprite-foice.webp";
import brassKnucklesItemSrc from "@/assets/characters/Josias/Itens/sprite-soco-ingles.webp";
import hammerItemSrc from "@/assets/characters/Josias/Itens/sprite-martelo.webp";
import revolverItemSrc from "@/assets/characters/Kaya/Itens/sprite-revolver.webp";
import bootsItemSrc from "@/assets/itens/sprite-boots.webp";
import relicItemSrc from "@/assets/itens/sprite-cafe.webp";
import guizoItemSrc from "@/assets/itens/Guizo.webp";
import lupaItemSrc from "@/assets/itens/lupa.webp";
import adrenalinaItemSrc from "@/assets/itens/sprite-adrenalina.webp";
import stairItemSrc from "@/assets/mapa/sprite-escada.webp";
import doorSrc from "@/assets/mapa/sprite-porta-fechada.webp";
import openDoorSrc from "@/assets/mapa/sprite-porta-aberta.webp";
import bossDoorSrc from "@/assets/mapa/sprite-porta-boss-fechada.webp";
import openBossDoorSrc from "@/assets/mapa/sprite-porta-boss-2-aberta.webp";
import reversedDoorSrc from "@/assets/mapa/sprite-porta-2-fechada.webp";
import openReversedDoorSrc from "@/assets/mapa/sprite-porta-2-aberta.webp";
import reversedBossDoorSrc from "@/assets/mapa/sprite-porta-boss-2-fechada.webp";
import openReversedBossDoorSrc from "@/assets/mapa/sprite-porta-boss-aberta.webp";
import wallTileSrc from "@/assets/mapa/sprite-parede.webp";
import floorTileSrc from "@/assets/mapa/sprite-chao-madeira.webp";
import bossFloorTileSrc from "@/assets/mapa/sprite-chao-boss.png";
import orkCrouchedSrc from "@/assets/villains/Comum/ork-agachado.webp";
import orkJumpingSrc from "@/assets/villains/Comum/ork-pulando.webp";
import knifeItemSrc from "@/assets/characters/Zhao/Itens/faca-zhao.webp";
import bookDropSrc from "@/assets/characters/Zhao/Itens/livro-drop.webp";
import eclidesCaseSrc from "@/assets/characters/Eclides/Itens/Maleta.webp";
import eclidesPistolItemSrc from "@/assets/characters/Eclides/Itens/Pistola.webp";
import ayameBowItemSrc from "@/assets/characters/Ayame/Itens/Arco-flecha.webp";
import ayameShamisenItemSrc from "@/assets/characters/Ayame/Itens/Shamisen.webp";
import ayameChargedSrc from "@/assets/characters/Ayame/Sprites/Ayame-carregado.webp";
import explosionOneSrc from "@/assets/explosao-1.webp";
import explosionTwoSrc from "@/assets/explosao-2.webp";

import lampOneSrc from "@/assets/mapa/sprite-lampada-1.webp";
import lampTwoSrc from "@/assets/mapa/sprite-lampada-2.webp";

import attackCursorSrc from "@/assets/sprite-attack-cursor.webp";
import swordSlashFrameOneSrc from "@/assets/sprite-corte.webp";
import swordSlashFrameTwoSrc from "@/assets/sprite-corte-2.webp";
import waveSpriteSrc from "@/assets/sprite-onda.webp";
import punchLineSrc from "@/assets/sprite-soco.webp";

import { CHARACTER_SPRITES, CHARACTERS, ENEMIES, KAIRO_WEAPON_SPRITES, SCARECROW_HIT_SPRITE, WEAPONS, createCharacterState, createEnemy, getCharacterSprite, type CharacterDefinition, type CharacterProgress } from "./characters";

import type { Enemy, HUD, Item, Projectile, Room, GameMode } from "./types";
import { completeDungeonRoom, generateDungeon } from "./modes/dungeon";
import { completeWave, spawnWave } from "./modes/waves";
import { SaladIcon } from "lucide-react";
import { addCoffee } from "./coffee";

export type { GameMode, HUD } from "./types";

const W = 11, TW = 64, TH = 32, WALL = 50;
// Sprite PNGs were cropped to their opaque bounds from 2048x2048 canvases.
// Keep their old on-screen footprint while preserving each crop's aspect ratio.
const SPRITE_SOURCE_SIZE = 2048;
const HERO_RENDER_HEIGHT = 76 * 1728 / SPRITE_SOURCE_SIZE;
const spriteWidth = (image: HTMLImageElement, size: number) => size * image.naturalWidth / SPRITE_SOURCE_SIZE;
const spriteHeight = (image: HTMLImageElement, size: number) => size * image.naturalHeight / SPRITE_SOURCE_SIZE;
const DIRS: [number, number][] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const HEAL_DROP_CHANCE = 0.25;
const HEAL_AMOUNT = 1;
const GUIZO_DROP_CHANCE = 0.025;
const RUNA_DROP_CHANCE = 0.06;
const ADRENALINA_DROP_CHANCE = 0.025;
const RUNA_MELEE_REACH_BONUS = 0.45;
const MAX_MELEE_REACH = 2.2;
const BASE_DAMAGE_INVINCIBILITY_DURATION = 0.8;
const GUIZO_DAMAGE_INVINCIBILITY_BONUS = 0.8;
const DUNGEON_PHASE_COUNT = 8;

export function startGame(canvas: HTMLCanvasElement, onHud: (h: HUD) => void, mode: GameMode = "dungeon", onPause?: (paused: boolean) => void, onSkipWave?: (skip: () => void) => void, character?: CharacterDefinition, progress?: CharacterProgress, onProgress?: () => void, onResumeReady?: (resume: () => void) => void, onDropTestItem?: (drop: (kind: Item["kind"]) => void) => void, onScarecrowKill?: (kills: number) => void) {
  const mkImg = (src: string) => { const image = new Image(); image.src = src; return image; };
  const selectedCharacter = character ?? CHARACTERS[0]!;
  const SPR = {
    hero: mkImg(selectedCharacter.sprites.melee),
    floorTile: mkImg(floorTileSrc),
    bossFloorTile: mkImg(floorTileSrc),
    lampOne: mkImg(lampOneSrc),
    lampTwo: mkImg(lampTwoSrc),
    wallTile: mkImg(wallTileSrc),
    wallTileSide: mkImg(wallTileSrc),
    heroAttack: mkImg(selectedCharacter.sprites.attack),
    heroKasinoAttackTwo: mkImg(selectedCharacter.attackFrameTwo ?? selectedCharacter.sprites.attack),
    heroRanged: mkImg(selectedCharacter.sprites.ranged),
    heroSpecial: mkImg(selectedCharacter.specialSprite ?? selectedCharacter.sprites.ranged),
    heroBombThrow: mkImg(selectedCharacter.bombThrowSprite ?? selectedCharacter.sprites.ranged),
    heroRangedAttack: selectedCharacter.sprites.rangedAttack ? mkImg(selectedCharacter.sprites.rangedAttack) : mkImg(selectedCharacter.sprites.ranged),
    ayameCharged: mkImg(ayameChargedSrc),
    slime: mkImg(ENEMIES.slime.sprite),
    bat: mkImg(ENEMIES.bat.sprite),
    boss: mkImg(ENEMIES.boss.sprite),
    bishop: mkImg(ENEMIES.bishop.sprite),
    caspian: mkImg(ENEMIES.caspian.sprite),
    horseOne: mkImg(ENEMIES.horseOne.sprite),
    horseTwo: mkImg(ENEMIES.horseTwo.sprite),
    ork: mkImg(ENEMIES.ork.sprite),
    scarecrow: mkImg(ENEMIES.scarecrow.sprite),
    scarecrowHit: mkImg(SCARECROW_HIT_SPRITE),
    orkCrouched: mkImg(orkCrouchedSrc),
    orkJumping: mkImg(orkJumpingSrc),
    playerProjectile: mkImg(selectedCharacter.id === "zhao" || selectedCharacter.id === "kairo" || selectedCharacter.id === "ayame" ? selectedCharacter.sprites.projectile : selectedCharacter.id === "kaya" || selectedCharacter.id === "eclides" ? CHARACTER_SPRITES.goldenProjectile : WEAPONS.ranged.projectile),
    bombProjectile: mkImg(selectedCharacter.bombProjectile ?? WEAPONS.ranged.projectile),
    explosions: [mkImg(explosionOneSrc), mkImg(explosionTwoSrc)],
    projectile: mkImg(CHARACTER_SPRITES.goldenProjectile),
    bishopProjectile: mkImg(CHARACTER_SPRITES.crossProjectile),
    potion: mkImg(potionSrc),
    heartItem: mkImg(heartItemSrc),
    bootsItem: mkImg(bootsItemSrc),
    relicItem: mkImg(relicItemSrc),
    stairItem: mkImg(stairItemSrc),
    door: mkImg(doorSrc),
    openDoor: mkImg(openDoorSrc),
    bossDoor: mkImg(bossDoorSrc),
    openBossDoor: mkImg(openBossDoorSrc),
    reversedDoor: mkImg(reversedDoorSrc),
    openReversedDoor: mkImg(openReversedDoorSrc),
    reversedBossDoor: mkImg(reversedBossDoorSrc),
    openReversedBossDoor: mkImg(openReversedBossDoorSrc),
    guizoItem: mkImg(guizoItemSrc),
    lupaItem: mkImg(lupaItemSrc),
    attackCursor: mkImg(attackCursorSrc),
    swordSlashFrames: [mkImg(swordSlashFrameOneSrc), mkImg(swordSlashFrameTwoSrc)],
    wave: mkImg(waveSpriteSrc),
    punchLine: mkImg(punchLineSrc),
  };
  const ITEM_SPRITES: Record<Item["kind"], HTMLImageElement> = {
    heart: SPR.heartItem,
    sword: mkImg(selectedCharacter.id === "ayame" ? ayameShamisenItemSrc : selectedCharacter.id === "kairo" ? KAIRO_WEAPON_SPRITES.crossbow : selectedCharacter.id === "eclides" ? eclidesPistolItemSrc : selectedCharacter.id === "zhao" ? knifeItemSrc : selectedCharacter.id === "kaya" ? scytheItemSrc : selectedCharacter.id === "josias" ? brassKnucklesItemSrc : swordItemSrc),
    boots: SPR.bootsItem,
    bow: mkImg(selectedCharacter.id === "ayame" ? ayameBowItemSrc : selectedCharacter.id === "kairo" ? KAIRO_WEAPON_SPRITES.kasino : selectedCharacter.id === "zhao" ? bookDropSrc : selectedCharacter.id === "kaya" ? revolverItemSrc : selectedCharacter.id === "josias" ? hammerItemSrc : WEAPONS.ranged.sprite),
    bombCase: mkImg(eclidesCaseSrc),
    potion: SPR.potion,
    relic: SPR.relicItem,
    phaseKey: SPR.stairItem,
    guizo: SPR.guizoItem,
    runa: SPR.lupaItem,
    adrenalina: mkImg(adrenalinaItemSrc),
  };
  const ctx = canvas.getContext("2d")!;
  const mobileMessageQuery = window.matchMedia("(max-width: 1024px), (hover: none) and (pointer: coarse)");
  const rooms = new Map<string, Room>();
  const itemCounts: HUD["itemCounts"] = { heart: 0, sword: 0, boots: 0, bow: 0, bombCase: 0, potion: 0, relic: 0, guizo: 0, runa: 0, adrenalina: 0 };
  let dungeonPhase = 1;
  const key = (x: number, y: number) => `${x},${y}`;
  const rnd = (a: number, b: number) => a + Math.random() * (b - a);

  if (mode === "dungeon") generateDungeon(rooms, key, mkRoom, dungeonPhase);
  else rooms.set(key(0, 0), mkRoom(0, 0, "start"));

  function mkRoom(gx: number, gy: number, kind: Room["kind"]): Room {
    const enemies: Enemy[] = [];
    if (kind === "normal") {
      const n = 2 + Math.floor(Math.random() * 3);
      const includeOrk = mode === "dungeon" && dungeonPhase >= 3 && Math.random() < 0.3;
      for (let i = 0; i < n; i++) {
        const ork = includeOrk && i === n - 1;
        const bat = !ork && Math.random() < 0.4;
        const enemy = createEnemy(ork ? "ork" : bat ? "bat" : "slime", rnd(2, 9), rnd(2, 6));
        enemy.shotCd = bat ? rnd(0.7, 1.5) : 0;
        enemies.push(enemy);
      }
    }
    return { gx, gy, enemies, items: [], cleared: kind === "start", visited: kind === "start", kind };
  }

  const p = { x: 5.5, y: mode === "character-test" ? 8.3 : 5.5, ...createCharacterState(selectedCharacter), hasSecondaryWeapon: selectedCharacter.id === "kairo" ? mode !== "dungeon" : selectedCharacter.id === "eclides" || (selectedCharacter.id === "zhao" || selectedCharacter.id === "ayame" ? mode !== "dungeon" : !["jeff", "kaya", "josias"].includes(selectedCharacter.id) || mode !== "dungeon"), fx: mode === "character-test" ? -1 : 0, fy: mode === "character-test" ? -1 : 1, atk: 0, cd: 0, inv: 0, stunT: 0, damageInvDuration: BASE_DAMAGE_INVINCIBILITY_DURATION, meleeReachBonus: 0 };
  if (selectedCharacter.id === "eclides" && mode === "dungeon") p.hasSecondaryWeapon = false;
  const projectiles: Projectile[] = [];
  const explosions: { x: number; y: number; age: number }[] = [];
  let room = rooms.get(key(0, 0))!;
  if (mode === "character-test") room.enemies.push(createEnemy("scarecrow", 5.5, 5.5));
  let scarecrowKills = 0;
  let wave = mode === "waves" ? 1 : 0;
  let waveBreak = 0;
  let msg = "Encontre o Café !";
  let msgT = 4;
  if (mode === "waves") spawnWave(room, wave, rnd, say);
  let status: HUD["status"] = "play";
  let paused = false;
  const skipWave = () => {
    if (mode !== "waves" || waveBreak <= 0 || status !== "play" || paused) return;
    waveBreak = 0;
    wave += 1;
    spawnWave(room, wave, rnd, say);
  };
  onSkipWave?.(skipWave);
  const keys = new Set<string>();
  let ayameChargeStarted = 0;
  let ayameChargedDamage = 1;
  let ayameChargePending = false;
  const resume = () => {
    if (!paused || status !== "play") return;
    paused = false;
    keys.clear();
    onPause?.(false);
  };
  onResumeReady?.(resume);
  const gameKeys = new Set(["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", "q", " "]);
  const kd = (e: KeyboardEvent) => {
    const k = e.key.toLowerCase();
    if (k === "escape" && status === "play") {
      e.preventDefault();
      if (!e.repeat) {
        paused = !paused;
        keys.clear();
        onPause?.(paused);
      }
      return;
    }
    if (paused) return;
    if (k === "t" || k === "x" && mode === "waves") {
      e.preventDefault();
      if (!e.repeat) skipWave();
      return;
    }
    if (!gameKeys.has(k)) {
      if (k === "tab") e.preventDefault();
      return;
    }
    e.preventDefault();
    keys.add(k);
    if (k === "q" && !e.repeat && p.hasSecondaryWeapon) {
      const wasKnife = selectedCharacter.id === "zhao" && p.weapon === "special";
      p.weapon = p.weapon === "primary" ? "special" : "primary";
      if (selectedCharacter.id === "zhao") p.spd += wasKnife ? -0.8 : 0.8;
      say(`${selectedCharacter.weaponLabels[p.weapon]} equipada!`);
    }
    if (k === " " && selectedCharacter.id === "ayame" && p.weapon === "primary") {
      if (!ayameChargePending) { ayameChargePending = true; ayameChargeStarted = performance.now(); }
    } else if (k === " " && (selectedCharacter.id === "kairo" && p.weapon === "special" || !e.repeat)) attack();
  };
  const ku = (e: KeyboardEvent) => {
    keys.delete(e.key.toLowerCase());
    if (e.key === " " && ayameChargePending) {
      ayameChargedDamage = 1 + Math.min(2, (performance.now() - ayameChargeStarted) / 1000);
      ayameChargePending = false;
      attack();
    }
  };
  window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
  let mouseAttackHeld = false;
  const click = (event: PointerEvent) => {
    if (event.button !== 0) return;
    mouseAttackHeld = true;
    if (selectedCharacter.id === "ayame" && p.weapon === "primary") {
      ayameChargePending = true;
      ayameChargeStarted = performance.now();
    } else attack();
  };
  const releaseMouseAttack = () => {
    mouseAttackHeld = false;
    if (ayameChargePending) {
      ayameChargedDamage = 1 + Math.min(2, (performance.now() - ayameChargeStarted) / 1000);
      ayameChargePending = false;
      attack();
    }
  };
  canvas.addEventListener("pointerdown", click);
  window.addEventListener("pointerup", releaseMouseAttack);
  window.addEventListener("pointercancel", releaseMouseAttack);
  window.addEventListener("blur", releaseMouseAttack);

  function say(m: string) { msg = m; msgT = m.startsWith("Espantalho morreu!") ? 8 : 3; }
  function sayItemPickup(m: string) {
    if (mobileMessageQuery.matches) {
      msg = "";
      msgT = 0;
      return;
    }
    say(m);
  }
  onDropTestItem?.((kind) => {
    if (mode !== "character-test" || kind === "phaseKey") return;
    room.items.push({ x: Math.max(0.5, Math.min(W - 0.5, p.x + p.fx * 1.05)), y: Math.max(0.5, Math.min(W - 0.5, p.y + p.fy * 1.05)), kind });
    say(`${kind === "bombCase" ? "Maleta de bombas" : kind === "boots" ? "Botas" : kind === "guizo" ? "Guizo" : kind === "runa" ? "Runa" : kind === "adrenalina" ? "Adrenalina" : kind === "heart" ? "Coração" : kind === "bow" ? "Arma à distância" : kind === "relic" ? "Café" : kind === "potion" ? "Poção" : "Arma"} dropado!`);
  });
  function keepEnemyInsideRoom(enemy: Enemy) {
    enemy.x = Math.max(enemy.r, Math.min(W - enemy.r, enemy.x));
    enemy.y = Math.max(enemy.r, Math.min(W - enemy.r, enemy.y));
  }
  function damageScarecrow(enemy: Enemy, damage: number) {
    enemy.hp -= damage;
    enemy.damageTaken = (enemy.damageTaken ?? 0) + damage;
    enemy.damagePopup = damage;
    enemy.damagePopupTimer = 0.9;
    enemy.hit = 0.28;
  }
  function clearRoomIfNeeded() {
    if (room.enemies.length || room.cleared) return;
    if (mode === "waves") {
      completeWave(room, { wave, waveBreak }, say, getBalancedWeaponDrop());
      if (Math.random() < RUNA_DROP_CHANCE) room.items.push({ x: 5.5, y: 5.5, kind: "runa" });
      waveBreak = 10;
      return;
    }
    const visitedRooms = [...rooms.values()].filter((candidate) => candidate.visited).length;
    const balancedWeaponDrop = getBalancedWeaponDrop();
    const balancedWeaponName = balancedWeaponDrop === "bombCase" ? "maleta de bombas" : selectedCharacter.weaponLabels[balancedWeaponKind()];
    completeDungeonRoom(room, visitedRooms, say, balancedWeaponDrop, balancedWeaponName, dungeonPhase === DUNGEON_PHASE_COUNT, balancedWeaponDrop, balancedWeaponName);
    if (Math.random() < RUNA_DROP_CHANCE) room.items.push({ x: 5.5, y: 5.5, kind: "runa" });
  }
  function getBalancedWeaponDrop(): Item["kind"] {
    return weaponDropFor(balancedWeaponKind());
  }
  function balancedWeaponKind(): WeaponKind {
    if (!p.hasSecondaryWeapon) return "special";
    return p.weaponDamage.primary <= p.weaponDamage.special ? "primary" : "special";
  }
  function weaponDropFor(weapon: WeaponKind): Item["kind"] {
    if (selectedCharacter.id === "eclides") return weapon === "special" ? "bombCase" : "sword";
    if (selectedCharacter.id === "ayame") return weapon === "special" ? "sword" : "bow";
    if (weapon === "special") return ["jeff", "josias", "kairo"].includes(selectedCharacter.id) ? "bow" : "sword";
    return ["kaya", "zhao"].includes(selectedCharacter.id) ? "bow" : "sword";
  }
  function removeDefeatedEnemies() {
    const survivors: Enemy[] = [];
    let respawnScarecrow = false;
    for (const enemy of room.enemies) {
      if (enemy.hp > 0) {
        survivors.push(enemy);
      } else {
        if (enemy.kind === "scarecrow" && mode === "character-test") {
          scarecrowKills += 1;
          onScarecrowKill?.(scarecrowKills);
          say(`Espantalho morreu! Dano total causado: ${Math.ceil(enemy.damageTaken ?? enemy.max)}.`);
          respawnScarecrow = true;
          continue;
        }
        onProgress?.();
        if (mode === "dungeon" && Math.random() < HEAL_DROP_CHANCE) {
          room.items.push({ x: enemy.x, y: enemy.y, kind: "potion" });
        } else if (mode === "waves" && Math.random() < 0.1) {
          room.items.push({ x: enemy.x, y: enemy.y, kind: "potion" });
        }
        if (Math.random() < GUIZO_DROP_CHANCE) room.items.push({ x: enemy.x, y: enemy.y, kind: "guizo" });
        if (Math.random() < ADRENALINA_DROP_CHANCE) room.items.push({ x: enemy.x, y: enemy.y, kind: "adrenalina" });
      }
    }
    room.enemies = survivors;
    if (respawnScarecrow) room.enemies.push(createEnemy("scarecrow", 5.5, 5.5));
  }
  function attack() {
    if (p.cd > 0 || status !== "play") return;
    const isKairoKasino = selectedCharacter.id === "kairo" && p.weapon === "special";
    const isAyameShamisen = selectedCharacter.id === "ayame" && p.weapon === "special";
    p.atk = selectedCharacter.id === "eclides" && p.weapon === "special" ? 1.8 : isKairoKasino ? 0.42 : isAyameShamisen ? 0.36 : 0.18;
    if (selectedCharacter.id === "eclides" && p.weapon === "special") {
      p.cd = 1.5;
      projectiles.push({ x: p.x + p.fx * 0.45, y: p.y + p.fy * 0.45, vx: p.fx * 5.5, vy: p.fy * 5.5, life: 0.65, flightTime: 0.65, owner: "player", damage: p.weaponDamage[p.weapon] + 3, explosive: true });
      return;
    }
    const isJosiasHammer = selectedCharacter.id === "josias" && p.weapon === "special";
    if (selectedCharacter.id === "ayame" && p.weapon === "primary") {
      p.cd = 0.42;
      projectiles.push({ x: p.x + p.fx * 0.45, y: p.y + p.fy * 0.45, vx: p.fx * 15, vy: p.fy * 15, life: 1.2, owner: "player", damage: p.weaponDamage.primary * ayameChargedDamage });
      ayameChargedDamage = 1;
      return;
    }
    if (isAyameShamisen) {
      p.cd = 0.36;
      for (const enemy of room.enemies) {
        if (Math.hypot(enemy.x - p.x, enemy.y - p.y) > 1.4 + p.meleeReachBonus + enemy.r) continue;
        if (enemy.kind === "scarecrow") damageScarecrow(enemy, p.weaponDamage.special);
        else { enemy.hp -= p.weaponDamage.special; enemy.hit = 0.2; }
      }
      removeDefeatedEnemies();
      clearRoomIfNeeded();
      return;
    }
    if (selectedCharacter.weaponStyles[p.weapon] === "ranged") {
      const isZhaoBook = selectedCharacter.id === "zhao";
      p.cd = isZhaoBook ? 0.62 : 0.42;
      const projectileSpeed = isZhaoBook ? 5.5 : 15;
      projectiles.push({ x: p.x + p.fx * 0.45, y: p.y + p.fy * 0.45, vx: p.fx * projectileSpeed, vy: p.fy * projectileSpeed, life: 1.2, owner: "player", damage: p.weaponDamage[p.weapon] * (isZhaoBook ? 2 : 1), spinning: isZhaoBook });
      return;
    }
    p.cd = isKairoKasino ? 0.42 : 0.35;
    const isJosiasPunch = selectedCharacter.id === "josias" && p.weapon === "primary";
    const baseMeleeReach = isJosiasHammer ? 1.85 : selectedCharacter.id === "kaya" ? 1.6 : selectedCharacter.id === "josias" ? 1.15 : 1.3;
    const meleeReach = isJosiasPunch ? baseMeleeReach + p.meleeReachBonus : Math.min(MAX_MELEE_REACH, baseMeleeReach + p.meleeReachBonus);
    const meleeDamage = selectedCharacter.id === "zhao" ? p.weaponDamage[p.weapon] * Math.max(1, p.spd / selectedCharacter.stats.speed) : p.weaponDamage[p.weapon] + (isJosiasPunch ? 1 : 0);
    let punchTarget: Enemy | undefined;
    let punchTargetDistance = Infinity;
    for (const e of room.enemies) {
      const hitX = e.x, hitY = e.y + (ENEMIES[e.kind].ranged ? 0.25 : 0);
      const dx = hitX - p.x, dy = hitY - p.y, d = Math.hypot(dx, dy);
      if (d < meleeReach + e.r && (dx * p.fx + dy * p.fy) / (d || 1) > 0.2) {
        if (isJosiasPunch) {
          if (d < punchTargetDistance) { punchTarget = e; punchTargetDistance = d; }
          continue;
        }
        if (e.kind === "scarecrow") damageScarecrow(e, meleeDamage);
        else { e.hp -= meleeDamage; e.x += (dx / d) * 0.5; e.y += (dy / d) * 0.5; }
        if (e.kind !== "scarecrow") e.hit = 0.28;
        keepEnemyInsideRoom(e);
      }
    }
    if (punchTarget) {
      const dx = punchTarget.x - p.x, dy = punchTarget.y - p.y, d = Math.hypot(dx, dy) || 1;
      if (punchTarget.kind !== "scarecrow") {
        punchTarget.hp -= meleeDamage;
        punchTarget.x += (dx / d) * 0.5; punchTarget.y += (dy / d) * 0.5;
      } else {
        damageScarecrow(punchTarget, meleeDamage);
      }
      if (punchTarget.kind !== "scarecrow") punchTarget.hit = 0.28;
      keepEnemyInsideRoom(punchTarget);
    }
    removeDefeatedEnemies();
    clearRoomIfNeeded();
  }

  function door(dir: number) {
    const [dx, dy] = DIRS[dir]!;
    return rooms.has(key(room.gx + dx, room.gy + dy));
  }

  function hurtPlayer(damage: number, knockX: number, knockY: number) {
    if (p.inv > 0 || status !== "play") return;
    p.hp = Math.max(0, p.hp - damage);
    p.inv = p.damageInvDuration;
    const distance = Math.hypot(knockX, knockY) || 1;
    p.x += (knockX / distance) * 0.6;
    p.y += (knockY / distance) * 0.6;
    if (p.hp <= 0) status = "dead";
  }

  function update(dt: number) {
    for (let i = explosions.length - 1; i >= 0; i--) {
      explosions[i]!.age += dt;
      if (explosions[i]!.age >= 0.36) explosions.splice(i, 1);
    }
    if (msgT > 0) msgT -= dt;
    if (status !== "play") return;
    p.cd -= dt; p.atk -= dt; p.inv -= dt;
    if ((selectedCharacter.id === "kairo" || selectedCharacter.id === "ayame" && p.weapon === "special") && (keys.has(" ") || mouseAttackHeld)) attack();
    if (p.stunT > 0) p.stunT = Math.max(0, p.stunT - dt);
    // Iso-aligned input: up = toward top of screen
    let ix = 0, iy = 0;
    if (keys.has("w") || keys.has("arrowup")) { ix -= 1; iy -= 1; }
    if (keys.has("s") || keys.has("arrowdown")) { ix += 1; iy += 1; }
    if (keys.has("a") || keys.has("arrowleft")) { ix -= 1; iy += 1; }
    if (keys.has("d") || keys.has("arrowright")) { ix += 1; iy -= 1; }
    const l = Math.hypot(ix, iy);
    if (l) { ix /= l; iy /= l; p.fx = ix; p.fy = iy; }
    if (p.stunT > 0 || selectedCharacter.id === "ayame" && p.weapon === "special" && (p.atk > 0 || keys.has(" ") || mouseAttackHeld)) ix = iy = 0;
    let nx = p.x + ix * p.spd * dt, ny = p.y + iy * p.spd * dt;
    const mid = (v: number) => Math.abs(v - 5.5) < 0.8;
    const open = mode === "dungeon" && room.cleared;
    // walls with door gaps
    if (ny < 0.4 && !(open && mid(nx) && door(0))) ny = 0.4;
    if (ny > W - 0.4 && !(open && mid(nx) && door(2))) ny = W - 0.4;
    if (nx < 0.4 && !(open && mid(ny) && door(3))) nx = 0.4;
    if (nx > W - 0.4 && !(open && mid(ny) && door(1))) nx = W - 0.4;
    p.x = nx; p.y = ny;
    // room transitions
    const go = (dx: number, dy: number, px: number, py: number) => {
      projectiles.length = 0;
      room = rooms.get(key(room.gx + dx, room.gy + dy))!; room.visited = true; p.x = px; p.y = py;
      if (room.kind === "boss" && !room.cleared) say("Um guardião protege o tesouro!");
    };
    if (mode === "dungeon" && p.y < -0.2) go(0, -1, 5.5, W - 0.6);
    else if (mode === "dungeon" && p.y > W + 0.2) go(0, 1, 5.5, 0.6);
    else if (mode === "dungeon" && p.x < -0.2) go(-1, 0, W - 0.6, 5.5);
    else if (mode === "dungeon" && p.x > W + 0.2) go(1, 0, 0.6, 5.5);

    if (mode === "waves" && waveBreak > 0) {
      waveBreak = Math.max(0, waveBreak - dt);
      if (waveBreak === 0) { wave += 1; spawnWave(room, wave, rnd, say); }
    }

    for (const e of room.enemies) {
      e.hit -= dt;
      if (e.damagePopupTimer !== undefined) e.damagePopupTimer = Math.max(0, e.damagePopupTimer - dt);
      if (e.kind === "scarecrow") continue;
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
      if (e.kind === "ork") {
        e.attackT = (e.attackT ?? 0) + dt;
        // Telegraph with a crouch, then leap toward the player's position.
        if (e.attackT >= 3.2 && e.attackT < 3.8 && e.jumpDx === undefined) {
          e.jumpDx = Math.max(-1, Math.min(1, dx / d)) * 3.5;
          e.jumpDy = Math.max(-1, Math.min(1, dy / d)) * 3.5;
          e.jumpX = e.x; e.jumpY = e.y;
        }
        if (e.attackT >= 3.8 && e.attackT < 4.35) {
          e.x = (e.jumpX ?? e.x) + (e.jumpDx ?? 0) * ((e.attackT - 3.8) / 0.55);
          e.y = (e.jumpY ?? e.y) + (e.jumpDy ?? 0) * ((e.attackT - 3.8) / 0.55);
          keepEnemyInsideRoom(e);
        }
        if (e.attackT >= 4.35) {
          const landingDistance = Math.hypot(p.x - e.x, p.y - e.y);
          if (landingDistance < 1.65) hurtPlayer(2, p.x - e.x, p.y - e.y);
          e.attackT = 0; e.jumpX = e.jumpY = e.jumpDx = e.jumpDy = undefined;
        }
        continue;
      }
      if (ENEMIES[e.kind].ranged) {
        if (e.kind === "bat") {
          const retreatSpeed = 0.45;
          e.x -= (dx / d) * retreatSpeed * dt;
          e.y -= (dy / d) * retreatSpeed * dt;
          keepEnemyInsideRoom(e);
        }
        e.shotCd -= dt;
        if (e.shotCd <= 0) {
          projectiles.push({ x: e.x, y: e.y, vx: (dx / d) * 4.2, vy: (dy / d) * 4.2, life: 2.5, owner: "enemy", damage: 1 });
          e.shotCd = 1.8 + rnd(0, 0.4);
        }
        continue;
      }

      if (e.kind === "horseOne" || e.kind === "horseTwo") {
        e.moveT += dt;
        const phase = e.moveT % 5.2;
        if (phase < 3.4) {
          // Circle while widening the gap, then turn back toward the player.
          const radial = Math.max(-0.4, Math.min(1.1, (3.8 - d) * 0.8));
          const direction = e.kind === "horseOne" ? 1 : -1;
          let moveX = (dx / d) * radial - (dy / d) * direction * 0.9;
          let moveY = (dy / d) * radial + (dx / d) * direction * 0.9;
          if (e.x < 1.4) moveX += 1.5;
          if (e.x > W - 1.4) moveX -= 1.5;
          if (e.y < 1.4) moveY += 1.5;
          if (e.y > W - 1.4) moveY -= 1.5;
          const length = Math.hypot(moveX, moveY) || 1;
          e.x += moveX / length * e.spd * dt;
          e.y += moveY / length * e.spd * dt;
        } else {
          // Commit to a short charge at the player's current position.
          if (phase < 3.5) { e.jumpDx = dx / d; e.jumpDy = dy / d; }
          e.x += (e.jumpDx ?? dx / d) * e.spd * 2.2 * dt;
          e.y += (e.jumpDy ?? dy / d) * e.spd * 2.2 * dt;
        }
      } else if (e.kind === "bishop") {
        // Correct inward when too far away and keep a steady orbit direction.
        e.moveT += dt;
        const desiredRange = 3.2;
        const radial = Math.max(-0.85, Math.min(0.85, (d - desiredRange) * 0.9));
        let moveX = (dx / d) * radial - (dy / d) * 0.9;
        let moveY = (dy / d) * radial + (dx / d) * 0.9;
        // Start steering away before reaching the walls so clamping cannot pin
        // the bishop in a corner and stop its orbit.
        const wallMargin = 1.6;
        if (e.x < wallMargin) moveX += (wallMargin - e.x) * 1.5;
        if (e.x > W - wallMargin) moveX -= (e.x - (W - wallMargin)) * 1.5;
        if (e.y < wallMargin) moveY += (wallMargin - e.y) * 1.5;
        if (e.y > W - wallMargin) moveY -= (e.y - (W - wallMargin)) * 1.5;
        const moveLength = Math.hypot(moveX, moveY) || 1;
        e.x += (moveX / moveLength) * e.spd * dt;
        e.y += (moveY / moveLength) * e.spd * dt;
        e.shotCd -= dt;
        if (e.shotCd <= 0 && d > 0.01) {
          projectiles.push({ x: e.x, y: e.y, vx: (dx / d) * 4.8, vy: (dy / d) * 4.8, life: 2.8, owner: "enemy", damage: 1, bishopCross: true });
          e.shotCd = 1.45 + rnd(0, 0.35);
        }
      } else if (e.kind === "boss") {
        // Start with a sideways dodge and use broad, slower turns while closing in.
        e.moveT += dt;
        const zigzag = Math.cos(e.moveT * 4.5) * 1.5;
        e.x += ((dx / d) - (dy / d) * zigzag) * e.spd * dt;
        e.y += ((dy / d) + (dx / d) * zigzag) * e.spd * dt;
      } else {
        e.x += (dx / d) * e.spd * dt; e.y += (dy / d) * e.spd * dt;
      }
      keepEnemyInsideRoom(e);
      if (d < e.r + 0.35) hurtPlayer(ENEMIES[e.kind].contactDamage, dx, dy);
    }
    // Keep every enemy type from occupying the same space. Resolve overlaps
    // after movement so enemies naturally queue behind one another as they
    // converge on the player.
    for (let i = 0; i < room.enemies.length; i++) {
      const a = room.enemies[i]!;
      for (let j = i + 1; j < room.enemies.length; j++) {
        const b = room.enemies[j]!;
        let dx = b.x - a.x, dy = b.y - a.y;
        let distance = Math.hypot(dx, dy);
        const minDistance = a.r + b.r;
        if (distance >= minDistance) continue;
        if (distance < 0.0001) {
          // Deterministic direction prevents coincident spawns from sticking.
          const angle = ((i * 31 + j * 17) % 360) * Math.PI / 180;
          dx = Math.cos(angle); dy = Math.sin(angle); distance = 1;
        }
        const push = (minDistance - distance) / 2;
        const nx = dx / distance, ny = dy / distance;
        a.x -= nx * push; a.y -= ny * push;
        b.x += nx * push; b.y += ny * push;
        keepEnemyInsideRoom(a);
        keepEnemyInsideRoom(b);
      }
    }
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const shot = projectiles[i]!;
      shot.x += shot.vx * dt; shot.y += shot.vy * dt; shot.life -= dt;
      let hit = false;
      if (shot.owner === "player") {
        for (const e of room.enemies) {
          const hitX = e.x, hitY = e.y + (ENEMIES[e.kind].ranged ? 0.25 : 0);
          if (Math.hypot(hitX - shot.x, hitY - shot.y) > e.r + 0.2) continue;
          if (e.kind === "scarecrow") {
            if (!shot.explosive) damageScarecrow(e, shot.damage);
          } else if (!shot.explosive) {
            e.hp -= shot.damage; e.hit = 0.15;
            const distance = Math.hypot(shot.vx, shot.vy) || 1;
            e.x += (shot.vx / distance) * 0.18; e.y += (shot.vy / distance) * 0.18;
            keepEnemyInsideRoom(e);
          }
          if (!shot.explosive) { hit = true; break; }
        }
      } else if (Math.hypot(p.x - shot.x, p.y - shot.y) < 0.42) {
        const canApplyBishopEffect = shot.bishopCross && p.inv <= 0;
        hurtPlayer(shot.damage, shot.vx, shot.vy);
        if (canApplyBishopEffect && status === "play") p.stunT = 1.25;
        hit = true;
      }
      const bombDetonated = shot.explosive && (hit || shot.life <= 0 || shot.x < 0.4 || shot.x > W - 0.4 || shot.y < 0.4 || shot.y > W - 0.4);
      if (bombDetonated) {
        explosions.push({ x: shot.x, y: shot.y, age: 0 });
        for (const enemy of room.enemies) {
          if (Math.hypot(enemy.x - shot.x, enemy.y - shot.y) > 1.7) continue;
          if (enemy.kind === "scarecrow") {
            damageScarecrow(enemy, shot.damage);
            continue;
          }
          enemy.hp -= shot.damage;
          enemy.hit = 0.2;
          const dx = enemy.x - shot.x, dy = enemy.y - shot.y, distance = Math.hypot(dx, dy) || 1;
          enemy.x += dx / distance * 0.45;
          enemy.y += dy / distance * 0.45;
          keepEnemyInsideRoom(enemy);
        }
      }
      if (hit || shot.life <= 0 || shot.x < 0.4 || shot.x > W - 0.4 || shot.y < 0.4 || shot.y > W - 0.4) projectiles.splice(i, 1);
    }
    removeDefeatedEnemies();
    clearRoomIfNeeded();
    room.items = room.items.filter((it) => {
      if (Math.hypot(it.x - p.x, it.y - p.y) > 0.6) return true;
      if (it.kind === "potion" && p.hp >= p.maxHp) return true;
      if (it.kind === "phaseKey") {
        dungeonPhase += 1;
        rooms.clear();
        generateDungeon(rooms, key, mkRoom, dungeonPhase);
        room = rooms.get(key(0, 0))!;
        p.x = 5.5;
        p.y = 5.5;
        projectiles.length = 0;
        sayItemPickup(`Fase ${dungeonPhase} de ${DUNGEON_PHASE_COUNT}! Um novo guardião aguarda.`);
        return false;
      }
      itemCounts[it.kind] += 1;
      if (it.kind === "heart") { p.maxHp += 1; p.hp = p.maxHp; sayItemPickup("Coração! Vida máxima +1"); }
      if (it.kind === "sword") {
        if (!p.hasSecondaryWeapon && (selectedCharacter.id === "kaya" || selectedCharacter.id === "zhao" || selectedCharacter.id === "ayame")) {
          p.hasSecondaryWeapon = true;
          sayItemPickup(`${selectedCharacter.weaponLabels.special} desbloqueado! Pressione Q para trocar de arma.`);
        } else {
          p.weaponDamage[(selectedCharacter.id === "ayame" || selectedCharacter.id === "kaya" || selectedCharacter.id === "zhao" ? "special" : "primary")] += 1;
          sayItemPickup(`${selectedCharacter.weaponLabels[(selectedCharacter.id === "ayame" || selectedCharacter.id === "kaya" || selectedCharacter.id === "zhao" ? "special" : "primary")]} aprimorada! Dano +1`);
        }
      }
      if (it.kind === "bombCase" && selectedCharacter.id === "eclides") {
        if (!p.hasSecondaryWeapon) {
          p.hasSecondaryWeapon = true;
          sayItemPickup("Maleta encontrada! Bombas desbloqueadas. Pressione Q para trocar de arma.");
        } else {
          p.weaponDamage.special += 1;
          sayItemPickup("Bomba aprimorada! Dano +1");
        }
      }
      if (it.kind === "boots") { p.spd += 0.6; sayItemPickup("Botas ligeiras! Velocidade +"); }
      if (it.kind === "potion") { const healed = Math.min(HEAL_AMOUNT, p.maxHp - p.hp); p.hp += healed; sayItemPickup(`Poção! +${healed} de vida`); }
      if (it.kind === "bow") {
        if (!p.hasSecondaryWeapon && (selectedCharacter.id === "jeff" || selectedCharacter.id === "josias" || selectedCharacter.id === "kairo")) {
          p.hasSecondaryWeapon = true;
          sayItemPickup(`${selectedCharacter.weaponLabels.special} desbloqueada! Pressione Q para trocar de arma.`);
        } else {
          const weapon: WeaponKind = ["jeff", "josias", "kairo"].includes(selectedCharacter.id) ? "special" : "primary";
          p.weaponDamage[weapon] += 1;
          sayItemPickup(`${selectedCharacter.weaponLabels[weapon]} reforçada! Dano +1`);
        }
      }
      if (it.kind === "guizo") { p.damageInvDuration += GUIZO_DAMAGE_INVINCIBILITY_BONUS; sayItemPickup("Guizo raro! Invencibilidade após dano aumentada!"); }
      if (it.kind === "runa") { p.meleeReachBonus += RUNA_MELEE_REACH_BONUS; sayItemPickup("Runa do Alcance! Range das armas melee aumentado!"); }
      if (it.kind === "adrenalina") {
        p.weaponDamage.primary += 1;
        p.weaponDamage.special += 1;
        sayItemPickup("Adrenalina! Dano das armas principal e especial +1");
      }
      if (it.kind === "relic" && mode !== "character-test") {
        if (mode === "dungeon") addCoffee();
        status = "win";
      }
      return false;
    });
  }

  // ---------- rendering ----------
  let ox = 0, oy = 0;
  const iso = (x: number, y: number): [number, number] => [ox + (x - y) * TW / 2, oy + (x + y) * TH / 2];
  function poly(pts: [number, number][], fill: string, stroke?: string) {
    ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function texturedQuad(image: HTMLImageElement, points: [number, number][]) {
    if (!image.complete || !image.naturalWidth || !image.naturalHeight) return false;
    const [a, b, , d] = points;
    const sw = image.naturalWidth, sh = image.naturalHeight;
    ctx.save();
    ctx.transform((b[0] - a[0]) / sw, (b[1] - a[1]) / sw, (d[0] - a[0]) / sh, (d[1] - a[1]) / sh, a[0], a[1]);
    ctx.drawImage(image, 0, 0);
    ctx.restore();
    return true;
  }
  function texturedWall(image: HTMLImageElement, points: [number, number][]) {
    if (!image.complete || !image.naturalWidth || !image.naturalHeight) return false;
    const [a, b, , d] = points;
    const sw = image.naturalWidth, sh = image.naturalHeight;
    ctx.save();
    ctx.transform((b[0] - a[0]) / sw, (b[1] - a[1]) / sw, -(d[0] - a[0]) / sh, -(d[1] - a[1]) / sh, d[0], d[1]);
    ctx.drawImage(image, 0, 0);
    ctx.restore();
    return true;
  }
  function render(t: number) {
    const dpr = window.devicePixelRatio || 1;
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    const pixelWidth = Math.round(cw * dpr), pixelHeight = Math.round(ch * dpr);
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = ctx.createRadialGradient(cw / 2, ch / 2, 50, cw / 2, ch / 2, cw * 0.7);
    g.addColorStop(0, "#1d1a22"); g.addColorStop(1, "#08070a");
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    // Scale the dungeon to the available viewport while leaving room for the HUD.
    const sceneScale = Math.min((cw - 48) / (W * TW), (ch - 112) / (W * TH), 2.8);
    ctx.setTransform(dpr * sceneScale, 0, 0, dpr * sceneScale, 0, 0);
    ox = cw / (2 * sceneScale); oy = ch / (2 * sceneScale) - (W * TH) / 2 + 20;
    const boss = room.kind === "boss";
    // floor
    // Paint a continuous base first so sub-pixel seams between transformed
    // canvas tiles reveal the floor color instead of the scene background.
    const floorBase = [iso(0, 0), iso(W, 0), iso(W, W), iso(0, W)] as [number, number][];
    poly(floorBase, boss ? "#462624" : "#3a363e");
    for (let i = 0; i < W; i++) for (let j = 0; j < W; j++) {
      const shade = ((i * 7 + j * 13 + room.gx * 3 + room.gy * 5) % 5) * 4;
      const base = boss ? [70 + shade, 38 + shade / 2, 36] : [58 + shade, 54 + shade, 62 + shade];
      const tile = [iso(i, j), iso(i + 1, j), iso(i + 1, j + 1), iso(i, j + 1)] as [number, number][];
      if (!texturedQuad(boss ? SPR.bossFloorTile : SPR.floorTile, tile)) poly(tile, `rgb(${base})`);
    }
    // back walls (top-left: x=0, top-right: y=0)
    const wallBackplate = (a: [number, number], b: [number, number]) => {
      poly([a, b, [b[0], b[1] - WALL], [a[0], a[1] - WALL]], "#38323b");
    };
    wallBackplate(iso(0, 0), iso(W, 0));
    wallBackplate(iso(0, 0), iso(0, W));
    const wallSeg = (a: [number, number], b: [number, number], image: HTMLImageElement, col: string) => {
      // Overlap adjacent wall sprites slightly along the wall. Their exact
      // shared edge can otherwise leave a one-pixel antialiasing gap.
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const length = Math.hypot(dx, dy);
      const overlap = 1.5;
      const ux = (dx / length) * overlap, uy = (dy / length) * overlap;
      const start: [number, number] = [a[0] - ux, a[1] - uy + 1];
      const end: [number, number] = [b[0] + ux, b[1] + uy + 1];
      const face = [start, end, [end[0], end[1] - WALL], [start[0], start[1] - WALL]] as [number, number][];
      if (!texturedWall(image, face)) poly(face, col, "rgba(0,0,0,0.5)");
    };
    for (let k = 0; k < W; k++) {
      // Keep the wall tile behind each doorway; the door sprite is drawn over it below.
      // These are visual-only canvas tiles and do not affect movement collision.
      wallSeg(iso(k, 0), iso(k + 1, 0), SPR.wallTile, k % 2 ? "#3a3440" : "#423b49");
      wallSeg(iso(0, k), iso(0, k + 1), SPR.wallTileSide, k % 2 ? "#2c2731" : "#332d39");
    }
    // Draw a sprite for every connected room. Only the entrance to the boss room differs.
    const drawDoor = (dir: number, x: number, y: number) => {
      const [dx, dy] = DIRS[dir]!;
      const nextRoom = rooms.get(key(room.gx + dx, room.gy + dy));
      if (!nextRoom) return;
      const reversed = dir === 0 || dir === 2;
      const open = mode === "dungeon" && room.cleared;
      const sprite = reversed
        ? nextRoom.kind === "boss"
          ? open ? SPR.openReversedBossDoor : SPR.reversedBossDoor
          : open ? SPR.openReversedDoor : SPR.reversedDoor
        : nextRoom.kind === "boss"
          ? open ? SPR.openBossDoor : SPR.bossDoor
          : open ? SPR.openDoor : SPR.door;
      if (!sprite.complete || !sprite.naturalWidth) return;
      const [sx, sy] = iso(x, y);
      // Keep the sprite upright and align its base with the doorway on the room edge.
      // Enlarge the door uniformly and keep its lower edge anchored to the wall.
      const height = WALL * 1.3;
      const width = height * sprite.naturalWidth / sprite.naturalHeight;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.drawImage(sprite, -width / 2, -height, width, height);
      ctx.restore();
    };
    const drawWallDoors = () => {
      if (door(0)) drawDoor(0, 5.5, 0);
      if (door(3)) drawDoor(3, 0, 5.5);
    };
    const drawLowerDoors = () => {
      if (door(1)) drawDoor(1, W - 0.8 + 1.1, 5.8);
      if (door(2)) drawDoor(2, 5.8, W + 0.2);
    };
    // Wall lamps
    for (const [x, y] of [[2.5, 0], [8.5, 0], [0, 2.5], [0, 8.5]] as [number, number][]) {
      const [sx, sy] = iso(x, y); const f = 0.7;
      const lampGlow = boss ? "255,0,24" : "255,170,70";
      const tg = ctx.createRadialGradient(sx, sy - 30, 2, sx, sy - 30, 60);
      tg.addColorStop(0, `rgba(${lampGlow},${0.5 * f})`); tg.addColorStop(1, `rgba(${lampGlow},0)`);
      ctx.fillStyle = tg; ctx.fillRect(sx - 60, sy - 90, 120, 120);
      // Lamp 1 faces the north wall; lamp 2 faces the west wall.
      const lamp = y === 0 ? SPR.lampTwo : SPR.lampOne;
      if (lamp.complete && lamp.naturalWidth > 0) {
        const height = 24;
        const width = height * lamp.naturalWidth / lamp.naturalHeight;
        ctx.drawImage(lamp, sx - width / 2, sy - height - 16, width, height);
      }
    }
    // Doors on the back walls stay behind entities; lower doors are drawn in front below.
    drawWallDoors();
    // entities sorted by depth
    type D = { d: number; draw: () => void };
    const list: D[] = [];
    const shadow = (sx: number, sy: number, r: number) => { ctx.fillStyle = "rgba(0,0,0,0.4)"; ctx.beginPath(); ctx.ellipse(sx, sy, r, r / 2, 0, 0, Math.PI * 2); ctx.fill(); };
    for (const it of room.items) list.push({
      // Keep the phase key on the layer directly behind the player so its tall sprite
      // cannot cover the character when they overlap.
      d: it.kind === "phaseKey" ? p.x + p.y - 0.001 : it.x + it.y, draw: () => {
        const [sx, sy] = iso(it.x, it.y); const b = it.kind === "phaseKey" ? 0 : Math.sin(t / 250) * 4;
        if (it.kind !== "phaseKey") shadow(sx, sy, 10);
        const size = it.kind === "sword" && selectedCharacter.id === "zhao" ? 32 : it.kind === "bow" && selectedCharacter.id === "kairo" ? 120 : { heart: 40, sword: 48, boots: 44, bow: 56, bombCase: 42, potion: 44, relic: 56, phaseKey: 56, guizo: 48, runa: 42, adrenalina: 36 }[it.kind];
        if (it.kind === "relic" || it.kind === "phaseKey") {
          // const glow = it.kind === "phaseKey" ? "70,210,255" : "255,220,90";
          // const rg = ctx.createRadialGradient(sx, sy - 24, 2, sx, sy - 24, 40); rg.addColorStop(0, `rgba(${glow},0.7)`); rg.addColorStop(1, `rgba(${glow},0)`); ctx.fillStyle = rg; ctx.fillRect(sx - 40, sy - 64, 80, 80);
        }
        if (it.kind === "guizo") {
          const rg = ctx.createRadialGradient(sx, sy - 20, 2, sx, sy - 20, 30); rg.addColorStop(0, "rgba(255,220,90,0.55)"); rg.addColorStop(1, "rgba(255,220,90,0)"); ctx.fillStyle = rg; ctx.fillRect(sx - 30, sy - 50, 60, 60);
        }
        const sprite = ITEM_SPRITES[it.kind];
        if (sprite.complete && sprite.naturalWidth > 0) {
          const width = spriteWidth(sprite, size), height = spriteHeight(sprite, size);
          if (it.kind === "phaseKey") {
            const width = spriteWidth(sprite, size), height = spriteHeight(sprite, size);
            ctx.save();
            ctx.translate(sx, sy - height / 2 + 5);
            // ctx.rotate(-35 * Math.PI / 180);
            ctx.drawImage(sprite, -width / 2, -height / 2, width, height);
            ctx.restore();
            return;
          }
          const lift = it.kind === "relic" ? 6 : 0;
          if (it.kind === "relic") {
            const rg = ctx.createRadialGradient(sx, sy - 20, 2, sx, sy - 20, 30); rg.addColorStop(0, "rgba(255,220,90,0.55)"); rg.addColorStop(1, "rgba(255,220,90,0)"); ctx.fillStyle = rg; ctx.fillRect(sx - 30, sy - 50, 60, 60);
          }
          ctx.drawImage(sprite, sx - width / 2, sy - height + 4 + b - lift, width, height);
        }
      }
    });
    for (const e of room.enemies) list.push({
      d: e.x + e.y, draw: () => {
        const [sx, sy] = iso(e.x, e.y); const s = e.r * 40;
        const lift = e.kind === "bat" ? 16 : s * 0.7 - 8;
        shadow(sx, sy, e.kind === "slime" ? 16 : s * 0.8);
        const jumping = e.kind === "ork" && (e.attackT ?? 0) >= 3.8;
        const crouching = e.kind === "ork" && (e.attackT ?? 0) >= 2.2 && (e.attackT ?? 0) < 3.8;
        const img = e.kind === "ork" ? (jumping ? SPR.orkJumping : crouching ? SPR.orkCrouched : SPR.ork) : e.kind === "scarecrow" && e.hit > 0 ? SPR.scarecrowHit : SPR[e.kind]; const size = e.kind === "bat" ? 80 : e.kind === "slime" ? 80 : e.kind === "ork" ? 96 : e.kind === "scarecrow" ? 100 : 76;
        const flip = (e.x - e.y > p.x - p.y) !== (e.kind === "scarecrow");
        const jumpProgress = jumping ? Math.max(0, Math.min(1, ((e.attackT ?? 3.8) - 3.8) / 0.55)) : 0;
        const spriteY = e.kind === "bat" ? sy : sy - lift + s * 0.7 - (jumping ? Math.sin(jumpProgress * Math.PI) * 42 : 0);
        if (e.kind === "ork" && (crouching || jumping)) {
          const radius = 1.65 * TW / 2;
          ctx.save(); ctx.globalAlpha = jumping ? 0.18 + jumpProgress * 0.2 : 0.12;
          ctx.strokeStyle = "#ffb347"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(sx, sy, radius, radius * 0.5, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        }
        ctx.save(); ctx.translate(sx, spriteY); if (flip) ctx.scale(-1, 1);
        if (e.hit > 0) ctx.filter = "brightness(3)";
        if (img.complete && img.naturalWidth > 0) {
          const width = spriteWidth(img, size), height = spriteHeight(img, size);
          ctx.drawImage(img, -width / 2, -height, width, height);
        }
        ctx.restore();
        if (e.kind === "scarecrow" && (e.damagePopupTimer ?? 0) > 0 && e.damagePopup !== undefined) {
          const damageValue = Number(e.damagePopup.toFixed(1));
          const damageY = spriteY - spriteHeight(img, size) - 10 - (1 - (e.damagePopupTimer ?? 0) / 0.9) * 16;
          ctx.save();
          ctx.font = "bold 18px sans-serif";
          ctx.textAlign = "center";
          ctx.lineWidth = 4;
          ctx.strokeStyle = "rgba(20, 12, 12, 0.9)";
          ctx.fillStyle = "#ffe072";
          ctx.strokeText(`-${damageValue}`, sx, damageY);
          ctx.fillText(`-${damageValue}`, sx, damageY);
          ctx.restore();
        }
        const isBoss = e.kind === "boss" || e.kind === "bishop" || e.kind === "caspian" || e.kind === "horseOne" || e.kind === "horseTwo";
        const lift2 = isBoss ? size - s * 0.7 - 10 : 0;
        if (isBoss) { ctx.fillStyle = "#222"; ctx.fillRect(sx - 30, sy - lift - lift2 - s - 14, 60, 6); ctx.fillStyle = e.kind === "bishop" ? "#a58cff" : e.kind === "caspian" ? "#5edb86" : e.kind === "horseOne" ? "#d9b568" : e.kind === "horseTwo" ? "#8eb5d0" : "#e84a5f"; ctx.fillRect(sx - 30, sy - lift - lift2 - s - 14, 60 * (e.hp / e.max), 6); }
      }
    });
    for (const shot of projectiles) list.push({
      d: shot.x + shot.y, draw: () => {
        const [sx, sy] = iso(shot.x, shot.y);
        const [vx, vy] = [(shot.vx - shot.vy) * TW / 2, (shot.vx + shot.vy) * TH / 2];
        const projectileSprite = shot.explosive ? SPR.bombProjectile : SPR.playerProjectile;
        if (shot.owner === "player" && projectileSprite.complete && projectileSprite.naturalWidth > 0) {
          if (shot.explosive) {
            const progress = Math.max(0, Math.min(1, 1 - shot.life / (shot.flightTime ?? 0.65)));
            const height = Math.sin(progress * Math.PI) * 58;
            shadow(sx, sy, 10);
            ctx.save(); ctx.translate(sx, sy - height - 22); ctx.rotate(Math.atan2(vy, vx));
          } else {
            ctx.save(); ctx.translate(sx, sy - 40); ctx.rotate(Math.atan2(vy, vx) + (shot.spinning ? t * 0.025 : 0));
          }
          const projectileSize = shot.explosive ? 36 : selectedCharacter.id === "zhao" ? 42 : 62;
          const width = spriteWidth(projectileSprite, projectileSize), height = spriteHeight(projectileSprite, projectileSize);
          ctx.scale(-1, 1); ctx.drawImage(projectileSprite, -width / 2, -height / 2, width, height); ctx.restore();
        } else if (shot.owner === "enemy" && shot.bishopCross && SPR.bishopProjectile.complete && SPR.bishopProjectile.naturalWidth > 0) {
          ctx.save(); ctx.translate(sx, sy - 24); ctx.rotate(Math.atan2(vy, vx));
          const width = spriteWidth(SPR.bishopProjectile, 36), height = spriteHeight(SPR.bishopProjectile, 36);
          ctx.drawImage(SPR.bishopProjectile, -width / 2, -height / 2, width, height); ctx.restore();
        } else if (shot.owner === "enemy" && SPR.projectile.complete && SPR.projectile.naturalWidth > 0) {
          ctx.save(); ctx.translate(sx, sy - 24); ctx.rotate(Math.atan2(vy, vx));
          const width = spriteWidth(SPR.projectile, 48), height = spriteHeight(SPR.projectile, 48);
          ctx.scale(-1, 1); ctx.drawImage(SPR.projectile, -width / 2, -height / 2, width, height); ctx.restore();
        }
      }
    });
    for (const explosion of explosions) list.push({
      d: explosion.x + explosion.y + 0.001, draw: () => {
        const [sx, sy] = iso(explosion.x, explosion.y);
        const frame = SPR.explosions[Math.min(1, Math.floor(explosion.age / 0.18))]!;
        const size = 112;
        if (frame.complete && frame.naturalWidth > 0) {
          const width = spriteWidth(frame, size), height = spriteHeight(frame, size);
          ctx.drawImage(frame, sx - width / 2, sy - height + 8, width, height);
        }
      }
    });
    list.push({
      d: p.x + p.y, draw: () => {
        const [sx, sy] = iso(p.x, p.y); shadow(sx, sy, 13);
        if (p.inv > 0 && Math.floor(t / 80) % 2) return;
        const [fx, fy] = [(p.fx - p.fy) * TW / 2, (p.fx + p.fy) * TH / 2];
        const [cursorX, cursorY] = iso(p.x + p.fx * 0.85, p.y + p.fy * 0.85);
        const [slashX, slashY] = iso(p.x + p.fx * 0.58, p.y + p.fy * 0.58);
        if (SPR.attackCursor.complete && SPR.attackCursor.naturalWidth > 0) {
          ctx.save(); ctx.translate(cursorX, cursorY - 3); ctx.rotate(Math.atan2(fy, fx));
          ctx.scale(-1, 1);
          const cursorSize = 50;
          const cursorWidth = spriteWidth(SPR.attackCursor, cursorSize);
          const cursorHeight = spriteHeight(SPR.attackCursor, cursorSize);
          ctx.drawImage(SPR.attackCursor, -cursorWidth / 2, -cursorHeight / 2, cursorWidth, cursorHeight);
          ctx.restore();
        }
        // Josias's punch uses a sweeping line; the hammer and other melee weapons use the shared two-frame swing.
        const isJosiasPunch = selectedCharacter.id === "josias" && p.weapon === "primary";
        const isKairoKasino = selectedCharacter.id === "kairo" && p.weapon === "special";
        const isAyameShamisen = selectedCharacter.id === "ayame" && p.weapon === "special";
        const attackAnimationDuration = isKairoKasino || isAyameShamisen ? 0.42 : 0.18;
        const isMeleeAttack = selectedCharacter.weaponStyles[p.weapon] === "melee";
        const [hx] = [(p.fx - p.fy)];
        const flipHero = selectedCharacter.id === "kairo" ? hx > 0.05 : hx < -0.05;
        if (isAyameShamisen && p.atk > 0 && SPR.wave.complete && SPR.wave.naturalWidth > 0) {
          const [centerX, centerY] = iso(p.x, p.y);
          const progress = Math.min(1, Math.max(0, (0.36 - p.atk) / 0.36));
          const waveRadius = 0.25 + progress * (1.4 + p.meleeReachBonus);
          const attackFade = Math.min(1, p.atk / 0.07);
          ctx.save();
          for (let index = 0; index < 4; index++) {
            const angle = (index / 4) * Math.PI * 2;
            const directionX = Math.cos(angle) * TW;
            const directionY = Math.sin(angle) * TH;
            const horizontalOffset = Math.abs(directionX) > Math.abs(directionY) ? 0.7 : 1;
            const x = centerX + directionX * waveRadius * horizontalOffset;
            const y = centerY + directionY * waveRadius + 2;
            const distance = Math.hypot((x - centerX) / TW, (y - centerY) / TH);
            const waveSize = 44 + distance * 18;
            const waveWidth = spriteWidth(SPR.wave, waveSize);
            const waveHeight = spriteHeight(SPR.wave, waveSize);
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(Math.atan2(directionY, directionX));
            ctx.globalAlpha = attackFade / (1 + distance * 0.35);
            ctx.drawImage(SPR.wave, -waveWidth / 2, -waveHeight / 2, waveWidth, waveHeight);
            ctx.restore();
          }
          ctx.restore();
        }
        ctx.save(); ctx.translate(sx, sy + 4); if (flipHero) ctx.scale(-1, 1);
        const isHammerAttack = selectedCharacter.id === "josias" && p.weapon === "special" && p.atk > 0;
        const heroSource = isHammerAttack ? selectedCharacter.sprites.rangedAttack ?? selectedCharacter.sprites.ranged : getCharacterSprite(selectedCharacter, p.weapon, p.atk > 0);
        const isEclidesBomb = selectedCharacter.id === "eclides" && p.weapon === "special";
        const isKairoAttacking = selectedCharacter.id === "kairo" && p.weapon === "special" && p.atk > 0;
        const isAyameFullyCharged = selectedCharacter.id === "ayame" && p.weapon === "primary" && ayameChargePending && performance.now() - ayameChargeStarted >= 2000;
        const heroSprite = isAyameFullyCharged ? SPR.ayameCharged : selectedCharacter.id === "ayame" && p.weapon === "primary" && ayameChargePending ? SPR.heroRangedAttack : selectedCharacter.id === "ayame" && isAyameShamisen && p.atk > 0 && 0.42 - p.atk >= 0.21 ? SPR.heroKasinoAttackTwo : isHammerAttack ? SPR.heroRangedAttack : isEclidesBomb && p.atk > 0 ? p.atk > 1.5 ? SPR.heroBombThrow : SPR.heroRangedAttack : isKairoAttacking && 0.42 - p.atk >= 0.21 ? SPR.heroKasinoAttackTwo : heroSource === selectedCharacter.specialSprite ? SPR.heroSpecial : heroSource === selectedCharacter.sprites.melee ? SPR.hero : heroSource === selectedCharacter.sprites.ranged ? SPR.heroRanged : selectedCharacter.weaponStyles[p.weapon] === "ranged" ? SPR.heroRangedAttack : SPR.heroAttack;
        if (heroSprite.complete && heroSprite.naturalWidth > 0) {
          const isKayaIdleScythe = selectedCharacter.id === "kaya" && heroSource === selectedCharacter.sprites.melee;
          const height = HERO_RENDER_HEIGHT * (isAyameShamisen && p.atk > 0 ? 0.9 : isKairoAttacking ? 1 : isKayaIdleScythe ? 1.1 : 1);
          const width = height * heroSprite.naturalWidth / heroSprite.naturalHeight;
          ctx.drawImage(heroSprite, -width / 2, -height, width, height);
        }
        ctx.restore();
        if (isMeleeAttack && p.atk > 0) {
          const elapsed = attackAnimationDuration - p.atk;
          const frame = isJosiasPunch || isKairoKasino ? SPR.punchLine : SPR.swordSlashFrames[Math.min(1, Math.floor(elapsed / 0.09))]!;
          if (!isAyameShamisen && frame.complete && frame.naturalWidth > 0) {
            const isJosiasHammer = selectedCharacter.id === "josias" && p.weapon === "special";
            const progress = Math.min(1, elapsed / attackAnimationDuration);
            const josiasFacingDown = isJosiasPunch && p.fx > 0.5 && p.fy > 0.5;
            const swingDistance = isJosiasPunch ? 0.34 + progress * (0.48 + p.meleeReachBonus) + (josiasFacingDown ? 0.55 : 0) : isJosiasHammer ? 0.78 : isKairoKasino ? 0.48 : 0.58;
            const [swingX, swingY] = iso(p.x + p.fx * swingDistance, p.y + p.fy * swingDistance);
            ctx.save();
            ctx.translate(swingX, swingY - (isJosiasPunch || isKairoKasino ? 28 : 10));
            ctx.rotate(Math.atan2(fy, fx));
            const slashSize = isJosiasPunch ? 54 + progress * (10 + p.meleeReachBonus * 20) : isJosiasHammer ? 88 : isKairoKasino ? 54 : 76;
            const slashWidth = spriteWidth(frame, slashSize);
            const slashHeight = spriteHeight(frame, slashSize);
            ctx.globalAlpha = Math.min(1, p.atk / 0.07);
            ctx.drawImage(frame, -slashWidth / 2, -slashHeight / 2, slashWidth, slashHeight);
            ctx.restore();
          }
        }
      }
    });
    list.sort((a, b) => a.d - b.d).forEach((x) => x.draw());
    drawLowerDoors();
    // The reference map is only used in dungeon mode; keep it clear of the HUD.
    if (mode === "dungeon") {
      const ms = 14, margin = 20, padding = 8;
      const xs = [...rooms.values()];
      const minX = Math.min(...xs.map((r) => r.gx)), maxX = Math.max(...xs.map((r) => r.gx));
      const minY = Math.min(...xs.map((r) => r.gy)), maxY = Math.max(...xs.map((r) => r.gy));
      const mapWidth = (maxX - minX + 1) * ms;
      const mx = cw - margin - padding - mapWidth, my = margin + padding;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "rgba(8, 7, 10, 0.72)";
      ctx.fillRect(mx - padding, my - padding, mapWidth + padding * 2, (maxY - minY + 1) * ms + padding * 2);
      for (const r of xs) {
        if (!r.visited && ![...DIRS].some(([dx, dy]) => rooms.get(key(r.gx + dx, r.gy + dy))?.visited)) continue;
        ctx.fillStyle = r === room ? "#ffd447" : r.visited ? (r.kind === "boss" ? "#a8322d" : "#8a8494") : "#3a3640";
        ctx.fillRect(mx + (r.gx - minX) * ms, my + (r.gy - minY) * ms, ms - 3, ms - 3);
      }
      ctx.restore();
    }
    if (msgT > 0 && !mobileMessageQuery.matches && !(mode === "character-test" && msg.startsWith("Espantalho morreu!"))) { ctx.globalAlpha = Math.min(1, msgT); ctx.fillStyle = "#f3e6c4"; ctx.font = "600 18px 'Cinzel', serif"; ctx.textAlign = "center"; ctx.fillText(msg, cw / 2, ch - 40); ctx.globalAlpha = 1; }
  }

  let last = performance.now(), raf = 0, hudT = 0;
  const loop = (t: number) => {
    const dt = Math.min((t - last) / 1000, 0.05); last = t;
    if (!paused) update(dt);
    render(t);
    hudT -= dt;
    if (hudT <= 0) { hudT = 0.1; onHud({ hp: p.hp, maxHp: p.maxHp, dmg: p.weaponDamage[p.weapon], rooms: xsVisited(), total: rooms.size, weapon: p.weapon, hasSecondaryWeapon: p.hasSecondaryWeapon, itemCounts: { ...itemCounts }, status, msg, mode, wave, phase: dungeonPhase, phaseCount: mode === "dungeon" ? DUNGEON_PHASE_COUNT : 0, enemiesRemaining: room.enemies.length, waveBreak, scarecrowKills }); }
    raf = requestAnimationFrame(loop);
  };
  const xsVisited = () => [...rooms.values()].filter((r) => r.visited).length;
  raf = requestAnimationFrame(loop);
  canvas.dataset["sceneReady"] = "1";
  return () => { cancelAnimationFrame(raf); window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); canvas.removeEventListener("pointerdown", click); window.removeEventListener("pointerup", releaseMouseAttack); window.removeEventListener("pointercancel", releaseMouseAttack); window.removeEventListener("blur", releaseMouseAttack); };
}
