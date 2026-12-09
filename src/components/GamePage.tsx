import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ChevronDown, ChevronUp, Maximize, Minimize, Pause } from "lucide-react";
import { startGame, type GameMode, type HUD } from "@/game/engine";
import potionSrc from "@/assets/itens/sprite-potion.webp";
import potionEmptySrc from "@/assets/itens/sprite-potion-empty.webp";
import heartItemSrc from "@/assets/itens/sprite-heart.webp";
import swordItemSrc from "@/assets/characters/Jeff/Itens/sprite-sword.webp";
import scytheItemSrc from "@/assets/characters/Kaya/Itens/sprite-foice.webp";
import brassKnucklesItemSrc from "@/assets/characters/Josias/Itens/sprite-soco-ingles.webp";
import hammerItemSrc from "@/assets/characters/Josias/Itens/sprite-martelo.webp";
import revolverItemSrc from "@/assets/characters/Kaya/Itens/sprite-revolver.webp";
import crossbowItemSrc from "@/assets/characters/Jeff/Itens/sprite-crossbow.webp";
import speedItemSrc from "@/assets/itens/spirte-indicador-velocidade.webp";
import relicItemSrc from "@/assets/itens/sprite-cafe.webp";
import guizoItemSrc from "@/assets/itens/Guizo.webp";
import lupasItemSrc from "@/assets/itens/lupa.webp";
import adrenalinaItemSrc from "@/assets/itens/sprite-adrenalina.webp";
import knifeItemSrc from "@/assets/characters/Zhao/Itens/faca-zhao.webp";
import bookDropSrc from "@/assets/characters/Zhao/Itens/livro-drop.webp";
import eclidesPistolItemSrc from "@/assets/characters/Eclides/Itens/Pistola.webp";
import eclidesBombCaseSrc from "@/assets/characters/Eclides/Itens/Maleta.webp";
import kairoCrossbowItemSrc from "@/assets/characters/Kairo/Itens/sprite-crossbow.webp";
import kairoKasinoItemSrc from "@/assets/characters/Kairo/Sprites/Kasino.webp";
import ayameBowItemSrc from "@/assets/characters/Ayame/Itens/Arco-flecha.webp";
import ayameShamisenItemSrc from "@/assets/characters/Ayame/Itens/Shamisen.webp";
import mobileAttackButtonMelee from "@/assets/mobile/botao-ataque-melee.webp";
import mobileAttackButtonRanged from "@/assets/mobile/botao-ataque-ranged.webp";
import mobileAttackButtonJosias from "@/assets/mobile/botao-ataque-josias.webp";
import mobileAttackButtonAyame from "@/assets/mobile/botao-ataque-ayame.webp";
import mobileChangeWeaponButton from "@/assets/mobile/troca-arma.webp";
import mobileFullScreenButton from "@/assets/mobile/full-screen.webp";
import pauseButton from "@/assets/mobile/pause.webp";

import { CHARACTERS, awardCharacterXp, getCharacterProgress, getSelectedCharacterId } from "@/game/characters";
import { Item } from "@/game/types";

type ItemIcon = { kind: Item['kind'], label: string, src: string }

export function GamePage({ mode }: { mode: GameMode }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const joystickRef = useRef<HTMLDivElement>(null);
  const mobileKeysRef = useRef(new Set<string>());
  const skipWaveRef = useRef<(() => void) | null>(null);
  const resumeRef = useRef<(() => void) | null>(null);
  const dropTestItemRef = useRef<((kind: Item["kind"]) => void) | null>(null);
  const [hud, setHud] = useState<HUD | null>(null);
  const [scarecrowKills, setScarecrowKills] = useState(0);
  const [paused, setPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [testItemsMinimized, setTestItemsMinimized] = useState(false);
  const [run, setRun] = useState(0);
  const [characterId] = useState(getSelectedCharacterId);
  const character = CHARACTERS.find((candidate) => candidate.id === characterId) ?? CHARACTERS[0]!;
  const itemIcons: ItemIcon[] = [
    { kind: "sword", label: character.id === "eclides" ? "Pistola" : character.id === "kairo" ? "Besta" : character.id === "ayame" ? "Shamisen" : "Arma corpo a corpo", src: character.id === "eclides" ? eclidesPistolItemSrc : character.id === "kairo" ? kairoCrossbowItemSrc : character.id === "zhao" ? knifeItemSrc : character.id === "kaya" ? scytheItemSrc : character.id === "josias" ? brassKnucklesItemSrc : character.id === "ayame" ? ayameShamisenItemSrc : swordItemSrc },
    ...(character.id !== "eclides" ? [{ kind: "bow" as const, label: character.id === "kairo" ? "Kasino" : character.id === "ayame" ? "Arco e flecha" : "Arma à distância", src: character.id === "kairo" ? kairoKasinoItemSrc : character.id === "zhao" ? bookDropSrc : character.id === "kaya" ? revolverItemSrc : character.id === "josias" ? hammerItemSrc : character.id === "ayame" ? ayameBowItemSrc : crossbowItemSrc }] : []),
    ...(character.id === "eclides" ? [{ kind: "bombCase" as const, label: "Maleta de bombas", src: eclidesBombCaseSrc }] : []),
    { kind: "boots", label: "Velocidade", src: speedItemSrc },
    { kind: "adrenalina", label: "Adrenalina", src: adrenalinaItemSrc },
    { kind: "guizo", label: "Guizo", src: guizoItemSrc },
    { kind: "runa", label: "Lupa", src: lupasItemSrc },
  ];
  const navigate = useNavigate();

  const setMobileKey = (key: string, pressed: boolean) => {
    const normalizedKey = key.toLowerCase();
    const keys = mobileKeysRef.current;
    if (pressed === keys.has(normalizedKey)) return;
    if (pressed) keys.add(normalizedKey);
    else keys.delete(normalizedKey);
    window.dispatchEvent(new KeyboardEvent(pressed ? "keydown" : "keyup", { key, bubbles: true, cancelable: true }));
  };

  const updateJoystick = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - (bounds.left + bounds.width / 2);
    const dy = event.clientY - (bounds.top + bounds.height / 2);
    const threshold = bounds.width * 0.16;
    const next = new Set<string>();
    if (Math.abs(dx) > threshold) next.add(dx < 0 ? "a" : "d");
    if (Math.abs(dy) > threshold) next.add(dy < 0 ? "w" : "s");
    for (const key of ["w", "a", "s", "d"]) setMobileKey(key, next.has(key));
    const knob = joystickRef.current?.querySelector<HTMLElement>(".mobile-joystick-knob");
    if (knob) {
      const distance = Math.hypot(dx, dy);
      const maxDistance = bounds.width * 0.28;
      const scale = distance > maxDistance ? maxDistance / distance : 1;
      knob.style.transform = `translate(${dx * scale}px, ${dy * scale}px)`;
    }
  };


  const weaponImage = hud && character.weaponStyles[hud.weapon] === "ranged" ? mobileAttackButtonRanged : characterId === "josias" ? mobileAttackButtonJosias : characterId === "kairo" ? mobileAttackButtonJosias : characterId === 'ayame' ? mobileAttackButtonAyame : mobileAttackButtonMelee
  const resetJoystick = () => {
    for (const key of ["w", "a", "s", "d"]) setMobileKey(key, false);
    const knob = joystickRef.current?.querySelector<HTMLElement>(".mobile-joystick-knob");
    if (knob) knob.style.transform = "translate(0, 0)";
  };

  useEffect(() => {
    const syncFullscreen = () => setIsFullscreen(document.fullscreenElement === ref.current?.parentElement);
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  const toggleFullscreen = async () => {
    const game = ref.current?.parentElement;
    if (!game) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await game.requestFullscreen();
    } catch {
      // Fullscreen can be unavailable in some mobile browsers; the game still fills the viewport.
    }
  };

  useEffect(() => {
    if (!ref.current) return;
    setHud(null);
    setPaused(false);
    setScarecrowKills(0);
    return startGame(ref.current, setHud, mode, setPaused, (skip) => { skipWaveRef.current = skip; }, character, getCharacterProgress(character.id), mode === "character-test" ? undefined : () => { awardCharacterXp(character.id); }, (resume) => { resumeRef.current = resume; }, (drop) => { dropTestItemRef.current = drop; }, setScarecrowKills);
  }, [run, mode, character]);

  return (
    <main className="game-page-shell relative h-screen w-screen overflow-hidden bg-background text-foreground">
      <canvas key={run} ref={ref} className="block h-full w-full" />
      {mode === "character-test" && <div className="mobile-test-items-position pointer-events-none absolute inset-x-0 top-1 z-5 flex justify-center px-3">
        <section aria-label="Itens para testar" className={`pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-2 rounded-lg border border-primary/50 bg-background/90 shadow-lg backdrop-blur-sm ${testItemsMinimized ? "gap-1 p-1 md:p-2" : "p-2"}`}>
          <span className={`px-2 text-xs font-semibold tracking-widest text-primary ${testItemsMinimized ? "hidden" : "mobile-test-items-heading"}`}>DROPAR ITEM</span>
          {itemIcons.filter(({ kind }) => kind !== "heart").map(({ kind, label, src }) => <button key={kind} type="button" onClick={() => dropTestItemRef.current?.(kind)} className={`flex items-center rounded border border-primary/40 text-xs text-foreground transition hover:bg-primary/15 ${testItemsMinimized ? "h-9 w-9 justify-center p-1" : "min-h-11 gap-1 px-2 mobile-test-item-button"}`} title={`Dropar ${label}`} aria-label={`Dropar ${label}`}>
            <img src={src} alt="" className={`object-contain ${testItemsMinimized ? "h-7 w-7" : "h-7 w-8 mobile-test-item-icon"}`} /><span className={testItemsMinimized ? "sr-only" : "mobile-test-item-label"}>{label}</span>
          </button>)}
          <button type="button" onClick={() => dropTestItemRef.current?.("heart")} className={`flex items-center rounded border border-primary/40 text-xs text-foreground transition hover:bg-primary/15 ${testItemsMinimized ? "h-9 w-9 justify-center p-1" : "min-h-11 gap-1 px-2 mobile-test-item-button"}`} title="Dropar Coração" aria-label="Dropar Coração"><img src={heartItemSrc} alt="" className={`object-contain ${testItemsMinimized ? "h-7 w-7" : "h-7 w-8 mobile-test-item-icon"}`} /><span className={testItemsMinimized ? "sr-only" : "mobile-test-item-label"}>Coração</span></button>
          <button type="button" onClick={() => setTestItemsMinimized((minimized) => !minimized)} className="hidden min-h-9 w-9 items-center justify-center rounded border border-primary/40 text-primary transition hover:bg-primary/15 md:flex" title={testItemsMinimized ? "Expandir barra de itens" : "Minimizar barra de itens"} aria-label={testItemsMinimized ? "Expandir barra de itens" : "Minimizar barra de itens"}>
            {testItemsMinimized ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </button>
        </section>
      </div>}
      {mode === "character-test" && hud?.msg.startsWith("Espantalho morreu!") && <div role="alert" className="pointer-events-none absolute left-1/2 top-24 z-20 w-max max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-lg border border-red-500/70 bg-background/95 px-5 py-3 text-center font-semibold text-red-300 shadow-xl">
        {hud.msg}
      </div>}
      <button type="button" className="mobile-fullscreen-button" onClick={toggleFullscreen} aria-label={isFullscreen ? "Sair da tela cheia" : "Ativar tela cheia"} title={isFullscreen ? "Sair da tela cheia" : "Tela cheia"}>
        <img src={mobileFullScreenButton} className="max-w-8 w-full" />
      </button>
      {hud?.status === "play" && !paused && <div className="mobile-game-controls" aria-label="Controles do jogo">
        <div
          ref={joystickRef}
          className="mobile-joystick mt-2"
          role="application"
          aria-label="Joystick para mover o personagem"
          onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); updateJoystick(event); }}
          onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) updateJoystick(event); }}
          onPointerUp={resetJoystick}
          onPointerCancel={resetJoystick}
          onLostPointerCapture={resetJoystick}
        ><span className="mobile-joystick-knob" /></div>
        <div className="mobile-action-buttons">
          <button type="button" className="mobile-action-button" aria-label="Atacar" onContextMenu={(event) => event.preventDefault()} onPointerDown={(event) => { event.preventDefault(); event.stopPropagation(); event.currentTarget.setPointerCapture(event.pointerId); setMobileKey(" ", true); }} onPointerUp={() => setMobileKey(" ", false)} onPointerCancel={() => setMobileKey(" ", false)} onClick={(event) => { if (event.detail === 0) { setMobileKey(" ", true); setMobileKey(" ", false); } }}>
            <img src={weaponImage} alt="" draggable={false} className="max-w-20" />
          </button>
          <button type="button" className="mobile-action-button" aria-label="Trocar de arma" onPointerDown={(event) => { event.stopPropagation(); event.currentTarget.setPointerCapture(event.pointerId); setMobileKey("q", true); setMobileKey("q", false); }} onClick={(event) => { if (event.detail === 0) { setMobileKey("q", true); setMobileKey("q", false); } }}>
            <img src={mobileChangeWeaponButton} alt="" className="max-w-20" />
          </button>
        </div>
      </div>}
      <div className="pointer-events-none absolute left-5 right-5 top-4 space-y-2">
        {hud && <HealthIndicator hud={hud} paused={paused} onPause={() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }))} />}
        {hud && <p className="text-sm text-primary">Arma {hud.weapon === "primary" ? "principal" : "especial"}: {character.weaponLabels[hud.weapon]}</p>}
        {hud && <p className="text-xs text-primary">{character.name} · NV. {getCharacterProgress(character.id).level}</p>}
      </div>
      {hud && <CounterItens itemIcons={itemIcons} hud={hud} />}
      <div className="pointer-events-none absolute right-5 top-4 space-y-2">
        {mode === "character-test" && <p aria-live="polite" className="rounded border border-primary/50 bg-background/80 px-3 py-2 text-sm font-semibold text-primary">ESPANTALHOS: {scarecrowKills}</p>}
        {hud?.mode === "waves" && <div className="mt-2 rounded border border-primary/50 bg-background/80 px-3 py-2 text-xs text-primary md:text-sm max-w-32 md:max-w-2xl"><strong>ONDA {hud.wave}</strong> <br className="block md:hidden" /> Inimigos restantes: {hud.enemiesRemaining}{hud.waveBreak > 0 && <><div className="text-xs text-muted-foreground">Próxima onda em {Math.ceil(hud.waveBreak)}s · recolha os itens</div><button type="button" onClick={() => skipWaveRef.current?.()} className="pointer-events-auto mt-2 rounded border border-primary px-3 py-1 text-xs font-semibold text-primary transition hover:bg-primary hover:text-primary-foreground">PULAR ESPERA</button></>}</div>}
      </div>
      <div className="pointer-events-none absolute right-5 top-32 space-y-2">
        {hud?.mode === "dungeon" && <p className="px-3 py-1 text-sm font-semibold text-primary">FASE {hud.phase} / {hud.phaseCount}</p>}
      </div>
      <div className="hidden pointer-events-none absolute left-5 bottom-4 space-y-2 lg:block">
        <p className="max-w-xs bottom-0 text-xs text-muted-foreground">WASD/setas para mover · Espaço ou clique para atacar · Q alterna entre as armas do personagem · ESC para pausar{mode === "waves" && " · T para pular a espera entre ondas"}</p>
      </div>
      {hud && hud.status !== "play" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-background/80 backdrop-blur-sm">
          <h2 className="font-sans text-5xl tracking-widest text-primary">{hud.status === "win" ? "CAFÉ FOI ENCONTRADO" : "VOCÊ CAIU"}</h2>
          <p className="text-muted-foreground">{hud.status === "win" ? "Mas era descafeínado!" : hud.mode === 'dungeon' ? "A masmorra muda a cada tentativa." : <p>Você chegou até a onda <strong className="text-yellow-300">{hud.wave}</strong></p>} </p>
          <button onClick={() => setRun((r) => r + 1)} className="rounded-md border border-primary px-6 py-2 font-sans tracking-widest text-primary transition hover:bg-primary hover:text-primary-foreground">DROGA!</button>
          <button onClick={() => navigate({ to: "/" })} className="font-sans text-sm text-muted-foreground transition hover:text-primary">VOLTAR AO MENU</button>
          {hud && <CounterItens itemIcons={itemIcons} hud={hud} />}
        </div>
      )}
      {paused && hud?.status === "play" && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-5 bg-background/85 p-6 text-center backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="pause-title">
          <h2 id="pause-title" className="font-sans text-5xl tracking-widest text-primary">JOGO PAUSADO</h2>
          <button autoFocus onClick={() => resumeRef.current?.()} className="rounded-md border border-primary px-6 py-2 font-sans tracking-widest text-primary transition hover:bg-primary hover:text-primary-foreground">CONTINUAR</button>
          <button onClick={() => setRun((r) => r + 1)} className="rounded-md border border-primary px-6 py-2 font-sans tracking-widest text-primary transition hover:bg-primary hover:text-primary-foreground">REINICIAR JOGO</button>
          <button onClick={() => navigate({ to: "/" })} className="font-sans text-sm text-muted-foreground transition hover:text-primary">VOLTAR AO MENU</button>
          {hud && <CounterItens itemIcons={itemIcons} hud={hud} />}
        </div>
      )}
    </main>
  );
}

function HealthIndicator({ hud, paused, onPause }: { hud: HUD; paused: boolean; onPause: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visibleIcons, setVisibleIcons] = useState(hud.maxHp);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const update = () => {
      const pauseWidth = window.matchMedia("(max-width: 1024px), (hover: none) and (pointer: coarse)").matches ? 48 : 0;
      const iconWidth = 32;
      const iconGap = 4;
      const availableWidth = container.clientWidth - pauseWidth - (pauseWidth ? 8 : 0);
      const fullWidth = hud.maxHp * iconWidth + Math.max(0, hud.maxHp - 1) * iconGap;
      if (fullWidth <= availableWidth) {
        setVisibleIcons(hud.maxHp);
        return;
      }
      const suffixWidth = 28 + String(hud.maxHp).length * 8;
      const iconsWidth = Math.max(0, Math.floor((availableWidth - suffixWidth - iconGap) / (iconWidth + iconGap)));
      setVisibleIcons(Math.min(hud.maxHp, iconsWidth));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(container);
    window.addEventListener("resize", update);
    window.matchMedia("(max-width: 1024px), (hover: none) and (pointer: coarse)").addEventListener("change", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      window.matchMedia("(max-width: 1024px), (hover: none) and (pointer: coarse)").removeEventListener("change", update);
    };
  }, [hud.maxHp]);

  return (
    <div ref={containerRef} className="flex w-full max-w-full items-center gap-2">
      {hud.status === "play" && !paused && <button type="button" className="mobile-pause-button pointer-events-auto shrink-0" aria-label="Pausar jogo" title="Pausar jogo" onClick={onPause}><img src={pauseButton} className="max-w-8 w-full" /></button>}
      <div className="flex min-w-0 items-center gap-1 overflow-hidden" aria-label={`${hud.hp} de ${hud.maxHp} vidas`}>
        {Array.from({ length: visibleIcons }).map((_, i) => <img className="h-8 w-auto shrink-0 object-contain" key={i} src={i < hud.hp ? potionSrc : potionEmptySrc} alt="" />)}
        {visibleIcons < hud.maxHp && <span className="shrink-0 px-1.5 py-0.5 text-sm font-semibold tabular-nums text-primary">×{hud.maxHp - visibleIcons}</span>}
      </div>
    </div>
  );
}

function CounterItens({ itemIcons, hud }: { itemIcons: ItemIcon[], hud: HUD }) {
  return (
    <div className="mobile-item-counters pointer-events-none absolute right-5 bottom-4 flex max-w-64 flex-wrap gap-x-3 gap-y-1 rounded px-2 py-1.5" aria-label="Itens coletados durante a partida">
      {itemIcons.map(({ kind, label, src }) => <div key={kind} className="flex items-center gap-1" title={`${label}: ${hud.itemCounts[kind]}`} aria-label={`${label}: ${hud.itemCounts[kind]}`}>
        <img className="w-10 max-w-10 max-h-8 object-contain" src={src} alt="" />
        <span className="text-md font-title font-semibold tabular-nums text-primary">{hud.itemCounts[kind]}</span>
      </div>)}
    </div>
  )
}
