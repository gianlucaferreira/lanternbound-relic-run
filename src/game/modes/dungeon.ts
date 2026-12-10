import type { Enemy, Room, Item } from "../types";
import { createEnemy } from "../characters";

const DIRS: [number, number][] = [[0, -1], [1, 0], [0, 1], [-1, 0]];

export function generateDungeon(
  rooms: Map<string, Room>,
  key: (x: number, y: number) => string,
  makeRoom: (gx: number, gy: number, kind: Room["kind"]) => Room,
  phase = 1,
) {
  let cx = 0, cy = 0;
  rooms.set(key(0, 0), makeRoom(0, 0, "start"));
  while (rooms.size < 9) {
    const [dx, dy] = DIRS[Math.floor(Math.random() * 4)]!;
    cx += dx; cy += dy;
    if (!rooms.has(key(cx, cy))) rooms.set(key(cx, cy), makeRoom(cx, cy, "normal"));
  }

  const distances = new Map<string, number>([[key(0, 0), 0]]);
  const queue: [number, number][] = [[0, 0]];
  while (queue.length) {
    const [x, y] = queue.shift()!;
    for (const [dx, dy] of DIRS) {
      const roomKey = key(x + dx, y + dy);
      if (rooms.has(roomKey) && !distances.has(roomKey)) {
        distances.set(roomKey, distances.get(key(x, y))! + 1);
        queue.push([x + dx, y + dy]);
      }
    }
  }
  const farthest = [...distances.entries()].sort((a, b) => b[1] - a[1])[0]![0];
  const bossRoom = rooms.get(farthest)!;
  bossRoom.kind = "boss";
  // Luke is exclusive to the final phase; earlier phases choose between
  // Caspian and the Bishop, with tougher encounters as phases advance.
  const boss = phase === 8 ? "boss" : Math.random() < 0.5 ? "caspian" : "bishop";
  bossRoom.enemies = [createEnemy(boss, 5.5, 4, { hp: 30 + (phase - 1) * 15, spd: phase === 8 ? 2.5 : boss === "caspian" ? 0.65 : 1.7 + (phase - 1) * 0.2 })];
  bossRoom.items = [];
}

export function completeDungeonRoom(room: Room, visitedRooms: number, say: (message: string) => void, secondaryWeapon: Item["kind"] = "bow", secondaryWeaponName = "besta", finalBoss = true, rangedDrop: Item["kind"] = "bow", rangedDropName = "besta") {
  const guaranteedSecondaryDrop = visitedRooms === 2;
  room.cleared = true;
  if (room.kind === "boss") {
    room.items.push({ x: 5.5, y: 5.5, kind: finalBoss ? "relic" : "phaseKey" });
    if (guaranteedSecondaryDrop) room.items.push({ x: 5.5, y: 5.5, kind: secondaryWeapon });
    say(finalBoss
      ? (guaranteedSecondaryDrop ? `O guardião caiu! Pegue o Café e a ${secondaryWeaponName}!` : "O guardião caiu! Pegue o Café!")
      : "Guardião derrotado! Pegue a escada para avançar de fase.");
  } else if (guaranteedSecondaryDrop) {
    room.items.push({ x: 5.5, y: 5.5, kind: secondaryWeapon });
    say(`Sala limpa! A ${secondaryWeaponName} garantida está no chão...`);
  } else if (Math.random() < 0.8) {
    const roll = Math.random();
    const kind: Item["kind"] = roll < 0.4 ? "heart" : roll < 0.7 ? "sword" : roll < 0.85 ? "boots" : rangedDrop;
    room.items.push({ x: 5.5, y: 5.5, kind });
    say(roll >= 0.85 ? `Sala limpa! ${rangedDropName === "besta" ? "Uma besta" : `Uma ${rangedDropName}`} está no chão...` : "Sala limpa! Algo brilha no chão...");
  } else say("Sala limpa!");
}

export function createBoss(hp: number, speed: number, x: number, y: number): Enemy {
  return createEnemy("boss", x, y, { hp, spd: speed });
}
