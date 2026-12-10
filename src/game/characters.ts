import jeffPortrait from "@/assets/characters/Jeff/Portrait/Jeff.webp";
import kayaPortrait from "@/assets/characters/Kaya/Portrait/Kaya.webp";
import josiasPortrait from "@/assets/characters/Josias/Portrait/Josias-po.webp";
import zhaoPortrait from "@/assets/characters/Zhao/Portrait/Zhao.webp";
import kairoPortrait from "@/assets/characters/Kairo/Portrait/Kairo.webp";
import kairoCrossbowSprite from "@/assets/characters/Kairo/Sprites/Idle-crossbow.webp";
import kairoKasinoSprite from "@/assets/characters/Kairo/Sprites/Idle-kasino.webp";
import kasinoSprite from "@/assets/characters/Kairo/Sprites/Kasino.webp";
import kairoKasinoAttackOne from "@/assets/characters/Kairo/Sprites/Kasino-ataque-1.webp";
import kairoKasinoAttackTwo from "@/assets/characters/Kairo/Sprites/Kasino-ataque-2.webp";
import kairoCrossbowItem from "@/assets/characters/Kairo/Itens/sprite-crossbow.webp";
import kairoArrow from "@/assets/characters/Kairo/Itens/sprite-arrow.webp";
import misterPortrait from "@/assets/characters/MisterM/Mister.webp";
import ayamePortrait from "@/assets/characters/Ayame/Portrait/Ayame.webp";
import ayameBowIdle from "@/assets/characters/Ayame/Sprites/Ayame-idle.webp";
import ayameBowAttack from "@/assets/characters/Ayame/Sprites/Ayame-atirando.webp";
import ayameShamisenIdle from "@/assets/characters/Ayame/Sprites/Ayame-Shamisen-idle.webp";
import ayameShamisenAttackOne from "@/assets/characters/Ayame/Sprites/Ayame-tocando-1.webp";
import ayameShamisenAttackTwo from "@/assets/characters/Ayame/Sprites/Ayame-tocando-2.webp";
import ayameArrow from "@/assets/characters/Ayame/Itens/flecha.webp";
import eclidesPortrait from "@/assets/characters/Eclides/Portrait/Eclides.webp";
import eclidesPistolSprite from "@/assets/characters/Eclides/Sprites/Idle-pistola.webp";
import eclidesBombSprite from "@/assets/characters/Eclides/Sprites/Idle-mina.webp";
import eclidesThrowSprite from "@/assets/characters/Eclides/Sprites/Pegando-bomba.webp";
import eclidesBombThrowSprite from "@/assets/characters/Eclides/Sprites/Jogando-bomba.webp";
import eclidesBombProjectile from "@/assets/characters/Eclides/Itens/Bomba.webp";
import zhaoDefaultSprite from "@/assets/characters/Zhao/Sprites/zhao-padrao.webp";
import zhaoKnifeSprite from "@/assets/characters/Zhao/Sprites/zhao-faca.webp";
import zhaoBookAttackSprite from "@/assets/characters/Zhao/Sprites/zhao-ataque-livro.webp";
import bookProjectileSprite from "@/assets/characters/Zhao/Itens/livro-projetil.webp";
import bookDropSprite from "@/assets/characters/Zhao/Itens/livro-drop.webp";

import jeffSprite from "@/assets/characters/Jeff/Sprites/Jeff-espada-1.webp";
import jeffAttackSprite from "@/assets/characters/Jeff/Sprites/Jeff-espada-2.webp";
import jeffRangedSprite from "@/assets/characters/Jeff/Sprites/Jeff-crossbow.webp";
import kayaMeleeSprite from "@/assets/characters/Kaya/Sprites/Kaya-Foice.webp";
import kayaAttackSprite from "@/assets/characters/Kaya/Sprites/Kaya-Foice-2.webp";
import kayaRangedSprite from "@/assets/characters/Kaya/Sprites/Kaya-Pistola.webp";

import josiasSprite from "@/assets/characters/Josias/Sprites/Josias.webp";
import josiasAttackSprite from "@/assets/characters/Josias/Sprites/Josias-2.webp";
import josiasRangedSprite from "@/assets/characters/Josias/Sprites/Josias-Martelo.webp";
import josiasRangedAttackSprite from "@/assets/characters/Josias/Sprites/Josias-Martelo-2.webp";

import slimeSprite from "@/assets/villains/Comum/sprite-slime.webp";
import batSprite from "@/assets/villains/Comum/sprite-bat.webp";
import bossSprite from "@/assets/villains/Boss/Luke/Sprite/Luke.webp";
import bishopSprite from "@/assets/villains/Boss/Bispo/Sprite/Bispo.webp";
import caspianSprite from "@/assets/villains/Boss/Caspian/Caspian.webp";
import horseOneSprite from "@/assets/villains/Boss/Cavalos/Cavalo-1.webp";
import horseTwoSprite from "@/assets/villains/Boss/Cavalos/Cavalo-2.webp";
import crossProjectileSprite from "@/assets/villains/Boss/Bispo/Item/Cruz-projetil.webp";
import orkSprite from "@/assets/villains/Comum/ork.webp";
import scarecrowIdleSprite from "@/assets/characters/Espantalho/Espantalho-1.webp";
import scarecrowHitSprite from "@/assets/characters/Espantalho/Espantalho-2.webp";
import crossbowSprite from "@/assets/characters/Jeff/Itens/sprite-crossbow.webp";
import arrowSprite from "@/assets/characters/Jeff/Itens/sprite-arrow.webp";
import silverProjectileSprite from "@/assets/projetil-dourado.webp";
import goldenProjectileSprite from "@/assets/projetil-dourado.webp";
import { isCharacterUnlocked } from "./coffee";

export type WeaponKind = "primary" | "special";
export type WeaponStyle = "melee" | "ranged";
export type CharacterId = "jeff" | "kaya" | "josias" | 'zhao' | 'kairo' | 'mister' | 'ayame' | 'eclides';
export type EnemyId = "slime" | "bat" | "boss" | "bishop" | "caspian" | "horseOne" | "horseTwo" | "ork" | "scarecrow";
export type CharacterDefinition = {
  id: CharacterId;
  name: string;
  title: string;
  primaryWeapon: string;
  specialWeapon: string;
  weaponStyles: Record<WeaponKind, WeaponStyle>;
  weaponLabels: Record<WeaponKind, string>;
  portrait: string;
  available: boolean,
  playable: boolean;
  stats: { hp: number; damage: number; speed: number };
  sprites: { melee: string; ranged: string; attack: string, rangedAttack?: string, projectile: string };
  bombProjectile?: string;
  specialSprite?: string;
  bombThrowSprite?: string;
  attackFrameTwo?: string;
};
export type CharacterProgress = { level: number; xp: number };
export type EnemyDefinition = {
  id: EnemyId;
  name: string;
  sprite: string;
  hp: number;
  speed: number;
  radius: number;
  ranged: boolean;
  contactDamage: number;
};
export type CharacterState = { hp: number; maxHp: number; weaponDamage: Record<WeaponKind, number>; spd: number; weapon: WeaponKind; hasSecondaryWeapon: boolean };
export type EnemyState = { x: number; y: number; hp: number; max: number; spd: number; r: number; kind: EnemyId; hit: number; shotCd: number; moveT: number; damageTaken?: number; damagePopup?: number; damagePopupTimer?: number; attackT?: number; jumpX?: number; jumpY?: number; jumpDx?: number; jumpDy?: number };

export const WEAPONS = {
  ranged: { name: "Besta", label: "BESTA", sprite: crossbowSprite, projectile: arrowSprite },
};

export const CHARACTERS: CharacterDefinition[] = [
  { id: "jeff", available: true, name: "JEFF JONES", title: "EXPLORADOR", primaryWeapon: "ESPADA", specialWeapon: "BESTA", weaponStyles: { primary: "melee", special: "ranged" }, weaponLabels: { primary: "ESPADA", special: "BESTA" }, portrait: jeffPortrait, playable: true, stats: { hp: 6, damage: 1, speed: 3.2 }, sprites: { melee: jeffSprite, ranged: jeffRangedSprite, attack: jeffAttackSprite, projectile: '' } },
  { id: "kaya", available: true, name: "KAYA BRYON", title: "INVENTORA", primaryWeapon: "PISTOLA", specialWeapon: "FOICE", weaponStyles: { primary: "ranged", special: "melee" }, weaponLabels: { primary: "PISTOLA", special: "FOICE" }, portrait: kayaPortrait, playable: true, stats: { hp: 6, damage: 1, speed: 3.2 }, sprites: { melee: kayaMeleeSprite, ranged: kayaRangedSprite, attack: kayaAttackSprite, projectile: '' } },
  { id: "josias", available: true, name: "JOSIAS ISCARIOTES", title: "LUTADOR", primaryWeapon: "SOCO", specialWeapon: "MARTELO", weaponStyles: { primary: "melee", special: "melee" }, weaponLabels: { primary: "SOCO", special: "MARTELO" }, portrait: josiasPortrait, playable: true, stats: { hp: 6, damage: 1, speed: 3.2 }, sprites: { melee: josiasSprite, ranged: josiasRangedSprite, attack: josiasAttackSprite, rangedAttack: josiasRangedAttackSprite, projectile: '' } },
  { id: 'zhao', available: true, name: 'ZHAO YING YUE', title: "REPÓRTER", primaryWeapon: "LIVRO", specialWeapon: "FACA", weaponStyles: { primary: "ranged", special: "melee" }, weaponLabels: { primary: 'LIVRO', special: 'FACA' }, portrait: zhaoPortrait, playable: true, stats: { hp: 6, damage: 1, speed: 3.2 }, sprites: { melee: zhaoKnifeSprite, ranged: zhaoDefaultSprite, attack: zhaoKnifeSprite, rangedAttack: zhaoBookAttackSprite, projectile: bookProjectileSprite } },

  { id: 'kairo', available: true, name: 'KAIRO HENRIQUE ARMANDO FILHO', title: "PROGRAMADOR", primaryWeapon: "BESTA", specialWeapon: "KASINO", weaponStyles: { primary: "ranged", special: "melee" }, weaponLabels: { primary: 'BESTA', special: 'KASINO' }, portrait: kairoPortrait, playable: true, stats: { hp: 6, damage: 1, speed: 3.2 }, sprites: { melee: kairoKasinoSprite, ranged: kairoCrossbowSprite, attack: kairoKasinoAttackOne, rangedAttack: kairoCrossbowSprite, projectile: kairoArrow }, attackFrameTwo: kairoKasinoAttackTwo },
  { id: 'mister', available: false, name: 'MISTER M', title: "ILUSIONISTA", primaryWeapon: "CALMA", specialWeapon: "CALMA", weaponStyles: { primary: "melee", special: "ranged" }, weaponLabels: { primary: 'CALMA', special: 'CALMA' }, portrait: misterPortrait, playable: true, stats: { hp: 6, damage: 1, speed: 3.2 }, sprites: { melee: josiasSprite, ranged: josiasRangedSprite, attack: josiasAttackSprite, projectile: '' } },
  { id: 'ayame', available: true, name: 'AYAME KURENAI', title: "ARTISTA", primaryWeapon: "ARCO E FLECHA", specialWeapon: "SHAMISEN", weaponStyles: { primary: "ranged", special: "melee" }, weaponLabels: { primary: 'ARCO E FLECHA', special: 'SHAMISEN' }, portrait: ayamePortrait, playable: true, stats: { hp: 6, damage: 1, speed: 3.2 }, sprites: { melee: ayameShamisenIdle, ranged: ayameBowIdle, attack: ayameShamisenAttackOne, rangedAttack: ayameBowAttack, projectile: ayameArrow }, specialSprite: ayameShamisenIdle, attackFrameTwo: ayameShamisenAttackTwo },
  { id: 'eclides', available: true, name: 'ECLIDES', title: "O GUIA", primaryWeapon: "PISTOLA", specialWeapon: "BOMBA", weaponStyles: { primary: "ranged", special: "ranged" }, weaponLabels: { primary: 'PISTOLA', special: 'BOMBA' }, portrait: eclidesPortrait, playable: true, stats: { hp: 6, damage: 1, speed: 3.2 }, sprites: { melee: eclidesPistolSprite, ranged: eclidesPistolSprite, attack: eclidesPistolSprite, rangedAttack: eclidesThrowSprite, projectile: '' }, specialSprite: eclidesBombSprite, bombThrowSprite: eclidesBombThrowSprite, bombProjectile: eclidesBombProjectile },
];


export const ENEMIES: Record<EnemyId, EnemyDefinition> = {
  slime: { id: "slime", name: "Slime", sprite: slimeSprite, hp: 4, speed: 0.65, radius: 0.33, ranged: false, contactDamage: 1 },
  bat: { id: "bat", name: "Morcego", sprite: batSprite, hp: 2, speed: 0, radius: 0.52, ranged: true, contactDamage: 1 },
  boss: { id: "boss", name: "Luke", sprite: bossSprite, hp: 30, speed: 1.7, radius: 0.5, ranged: false, contactDamage: 3 },
  bishop: { id: "bishop", name: "O Bispo", sprite: bishopSprite, hp: 30, speed: 1.7, radius: 0.5, ranged: false, contactDamage: 1 },
  caspian: { id: "caspian", name: "Caspian", sprite: caspianSprite, hp: 30, speed: 0.65, radius: 0.5, ranged: false, contactDamage: 5 },
  horseOne: { id: "horseOne", name: "Cavalo 1", sprite: horseOneSprite, hp: 30, speed: 1.8, radius: 0.5, ranged: false, contactDamage: 2 },
  horseTwo: { id: "horseTwo", name: "Cavalo 2", sprite: horseTwoSprite, hp: 30, speed: 1.8, radius: 0.5, ranged: false, contactDamage: 2 },
  ork: { id: "ork", name: "Ork", sprite: orkSprite, hp: 12, speed: 0, radius: 0.58, ranged: false, contactDamage: 1 },
  scarecrow: { id: "scarecrow", name: "Espantalho", sprite: scarecrowIdleSprite, hp: 100, speed: 0, radius: 0.62, ranged: false, contactDamage: 0 },
};

export const SCARECROW_HIT_SPRITE = scarecrowHitSprite;

export const CHARACTER_SPRITES = { silverProjectile: silverProjectileSprite, goldenProjectile: goldenProjectileSprite, bookDrop: bookDropSprite, crossProjectile: crossProjectileSprite };

export const KAIRO_WEAPON_SPRITES = { crossbow: kairoCrossbowItem, arrow: kairoArrow, kasino: kasinoSprite };

export function createCharacterState(character: CharacterDefinition): CharacterState {
  return { hp: character.stats.hp, maxHp: character.stats.hp, weaponDamage: { primary: character.stats.damage, special: character.stats.damage }, spd: character.stats.speed, weapon: "primary", hasSecondaryWeapon: true };
}

export function createEnemy(id: EnemyId, x: number, y: number, overrides: Partial<Pick<EnemyState, "hp" | "spd">> = {}): EnemyState {
  const definition = ENEMIES[id];
  const hp = overrides.hp ?? definition.hp;
  return { x, y, hp, max: hp, spd: overrides.spd ?? definition.speed, r: definition.radius, kind: id, hit: 0, shotCd: 0, moveT: 0 };
}

export function getCharacterSprite(character: CharacterDefinition | undefined, weapon: WeaponKind, attacking = false): string {
  const selected = character ?? CHARACTERS[0]!;
  if (selected.id === "ayame" && weapon === "special") return attacking ? selected.sprites.attack : selected.specialSprite ?? selected.sprites.melee;
  if (selected.id === "eclides") return weapon === "special" ? attacking ? selected.sprites.rangedAttack ?? selected.specialSprite ?? selected.sprites.ranged : selected.specialSprite ?? selected.sprites.ranged : selected.sprites.ranged;
  if (selected.id === "josias" && weapon === "special") return attacking ? selected.sprites.rangedAttack ?? selected.sprites.ranged : selected.sprites.ranged;
  if (selected.weaponStyles[weapon] === "ranged") return attacking ? selected.sprites.rangedAttack ?? selected.sprites.ranged : selected.sprites.ranged;
  return attacking ? selected.sprites.attack : selected.sprites.melee;
}

const SELECTED_KEY = "lanternbound:selected-character";
const PROGRESS_KEY = "lanternbound:character-progress";
const defaultProgress: CharacterProgress = { level: 1, xp: 0 };
const isBrowser = typeof window !== "undefined";

export function getSelectedCharacterId(): CharacterId {
  if (!isBrowser) return CHARACTERS[0]!.id;
  const saved = window.localStorage.getItem(SELECTED_KEY);
  return CHARACTERS.some((character) => character.id === saved && character.playable && (character.available || isCharacterUnlocked(character.id))) ? saved as CharacterId : CHARACTERS[0]!.id;
}

export function saveSelectedCharacter(id: string) {
  if (CHARACTERS.some((character) => character.id === id && character.playable && (character.available || isCharacterUnlocked(character.id))) && isBrowser) window.localStorage.setItem(SELECTED_KEY, id);
}

export function getCharacterProgress(id: string): CharacterProgress {
  if (!isBrowser) return defaultProgress;
  try {
    const saved = JSON.parse(window.localStorage.getItem(PROGRESS_KEY) ?? "{}") as Record<string, CharacterProgress>;
    const progress = saved[id];
    return progress && Number.isFinite(progress.level) && Number.isFinite(progress.xp) ? progress : defaultProgress;
  } catch { return defaultProgress; }
}

export function awardCharacterXp(id: string, amount = 1): CharacterProgress {
  const current = getCharacterProgress(id);
  const xp = current.xp + amount;
  const next = { level: current.level + Math.floor(xp / 10), xp: xp % 10 };
  if (isBrowser) {
    try {
      const saved = JSON.parse(window.localStorage.getItem(PROGRESS_KEY) ?? "{}") as Record<string, CharacterProgress>;
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify({ ...saved, [id]: next }));
    } catch { /* Progress remains playable if storage is unavailable. */ }
  }
  return next;
}
