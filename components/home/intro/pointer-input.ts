"use client";
/**
 * Entrada do mouse/toque da abertura 3D, sem three.js: o herói importa este
 * arquivo direto, então ele precisa ficar leve. A parte WebGL fica em pointer.tsx.
 */
import { useEffect } from "react";
import type { PointerState } from "@/lib/intro-state";

type Ref<T> = React.RefObject<T>;

export const MAX_TAPS = 6;
export const NO_TAP = 99;
export const TAP_LIFE = 1.7;
export const IDLE_AFTER = 3;
export const nowS = () => performance.now() / 1000;
export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const damp = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

/* ------------------------------------------------------------------ entrada */
/** Dados que o PointerState não guarda: se o ponteiro está presente e quando se moveu. */
interface Presence {
  inside: boolean;
  lastMove: number;
  /** Posição exata do dedo/cursor: a luz a segue sem atraso; x/y do PointerState movem a câmera. */
  fx: number;
  fy: number;
  /** Muda a cada contato novo: o campo renasce ali em vez de riscar a tela. */
  contact: number;
}
const presence = new WeakMap<PointerState, Presence>();
export function presenceOf(p: PointerState) {
  let m = presence.get(p);
  if (!m) {
    m = { inside: false, lastMove: -NO_TAP, fx: 0.5, fy: 0.5, contact: 0 };
    presence.set(p, m);
  }
  return m;
}

const INTERACTIVE = "a,button,input,select,textarea,label,[role='button']";
const TAP_SLOP = 10;
const TAP_TIME = 0.5;

export function usePointerField(root: Ref<HTMLElement | null>, pointer: Ref<PointerState>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let raf = 0;
    let lastFrame = 0;
    let px = 0.5;
    let py = 0.5;
    // mira: para onde x/y caminham (no toque) ou posição imediata (no mouse)
    let tx = 0.5;
    let ty = 0.5;
    let cx = 0;
    let cy = 0;
    let haveClient = false;
    // gesto em andamento
    let id = -1;
    let sx = 0;
    let sy = 0;
    let st = 0;
    let travel = 0;
    let ignore = false;
    let dragging = false;
    let releasedAt = 0;

    const read = (clientX: number, clientY: number) => {
      const r = el.getBoundingClientRect();
      tx = clamp((clientX - r.left) / Math.max(1, r.width), 0, 1);
      ty = clamp((clientY - r.top) / Math.max(1, r.height), 0, 1);
      const m = presenceOf(pointer.current);
      m.fx = tx;
      m.fy = ty;
    };

    const frame = (ms: number) => {
      raf = 0;
      const p = pointer.current;
      const dt = clamp((ms - lastFrame) / 1000, 0.001, 0.05);
      lastFrame = ms;
      let busy = false;
      if (p.touch) {
        if (dragging) {
          const k = damp(16, dt);
          p.x += (tx - p.x) * k;
          p.y += (ty - p.y) * k;
          busy = true;
        } else if (id === -1) {
          // solta o dedo: volta devagar ao centro
          const wait = ms / 1000 - releasedAt < 0.35;
          const k = wait ? 0 : damp(1.7, dt);
          p.x += (0.5 - p.x) * k;
          p.y += (0.5 - p.y) * k;
          busy = wait || Math.abs(p.x - 0.5) + Math.abs(p.y - 0.5) > 0.002;
        }
      } else {
        p.x = tx;
        p.y = ty;
      }
      // o retorno ao centro não conta como gesto, portanto não gera velocidade
      const live = !p.touch || dragging;
      const k = damp(14, dt);
      p.vx += ((live ? clamp((p.x - px) / dt, -8, 8) : 0) - p.vx) * k;
      p.vy += ((live ? clamp((p.y - py) / dt, -8, 8) : 0) - p.vy) * k;
      px = p.x;
      py = p.y;
      if (Math.abs(p.vx) + Math.abs(p.vy) > 0.004) busy = true;
      else p.vx = p.vy = 0;
      if (busy) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (raf) return;
      lastFrame = performance.now() - 16;
      raf = requestAnimationFrame(frame);
    };

    const enterAt = (p: PointerState) => {
      // primeira aparição: sem salto, logo sem velocidade falsa
      p.x = px = tx;
      p.y = py = ty;
      p.vx = p.vy = 0;
      presenceOf(p).contact++;
    };

    const move = (e: PointerEvent) => {
      const p = pointer.current;
      const m = presenceOf(p);
      const touch = e.pointerType === "touch";
      if (touch) {
        if (e.pointerId !== id) return;
        travel = Math.max(travel, Math.hypot(e.clientX - sx, e.clientY - sy));
        if (ignore) return;
        read(e.clientX, e.clientY);
        m.lastMove = nowS();
        if (!dragging) {
          if (Math.abs(e.clientX - sx) < TAP_SLOP || Math.abs(e.clientX - sx) < Math.abs(e.clientY - sy)) return;
          dragging = true;
          p.vx = p.vy = 0;
          px = p.x;
          py = p.y;
        }
      } else {
        if (!e.isPrimary) return;
        if (e.pointerId === id) travel = Math.max(travel, Math.hypot(e.clientX - sx, e.clientY - sy));
        cx = e.clientX;
        cy = e.clientY;
        haveClient = true;
        read(cx, cy);
        if (!m.inside || p.touch) enterAt(p);
      }
      p.touch = touch;
      p.active = true;
      m.inside = true;
      m.lastMove = nowS();
      wake();
    };

    const down = (e: PointerEvent) => {
      if (!e.isPrimary || e.button !== 0) {
        // segundo dedo (pinça) cancela o toque
        if (e.pointerType === "touch") travel = TAP_SLOP * 2;
        return;
      }
      const p = pointer.current;
      const touch = e.pointerType === "touch";
      ignore = !!(e.target as Element | null)?.closest?.(INTERACTIVE);
      id = e.pointerId;
      sx = e.clientX;
      sy = e.clientY;
      st = nowS();
      travel = 0;
      dragging = false;
      p.down = true;
      p.touch = touch;
      if (touch) {
        // a luz acende sob o dedo já no contato; a câmera só gira se houver arrasto
        const m = presenceOf(p);
        haveClient = false;
        m.inside = !ignore;
        if (!ignore) {
          read(sx, sy);
          m.lastMove = st;
          m.contact++;
        }
      }
      if (!ignore) p.active = true;
    };

    const release = (p: PointerState, touch: boolean) => {
      id = -1;
      dragging = false;
      p.down = false;
      releasedAt = nowS();
      if (touch) presenceOf(p).inside = false;
      wake();
    };

    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      const p = pointer.current;
      travel = Math.max(travel, Math.hypot(e.clientX - sx, e.clientY - sy));
      const t = nowS();
      const inRoot = e.target instanceof Node && el.contains(e.target);
      if (!ignore && inRoot && travel < TAP_SLOP && t - st < TAP_TIME) {
        const r = el.getBoundingClientRect();
        // reaproveita o registro mais antigo quando o anel está cheio
        const tap = p.taps.length >= MAX_TAPS ? p.taps.shift()! : { x: 0, y: 0, t: 0 };
        tap.x = clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1);
        tap.y = clamp((e.clientY - r.top) / Math.max(1, r.height), 0, 1);
        tap.t = t;
        p.taps.push(tap);
        p.active = true;
        if (e.pointerType !== "touch") presenceOf(p).lastMove = t;
      }
      release(p, e.pointerType === "touch");
    };

    const cancel = (e: PointerEvent) => {
      if (e.pointerId === id) release(pointer.current, e.pointerType === "touch");
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      presenceOf(pointer.current).inside = false;
      haveClient = false;
      wake();
    };
    const blur = () => {
      const p = pointer.current;
      presenceOf(p).inside = false;
      haveClient = false;
      release(p, p.touch);
    };
    // a página rolou sob um mouse parado: o retângulo mudou
    const scroll = () => {
      if (!haveClient || pointer.current.touch) return;
      read(cx, cy);
      wake();
    };

    // pan-y: o navegador cuida da rolagem vertical e nos entrega o arrasto horizontal
    const touchAction = el.style.touchAction;
    el.style.touchAction = "pan-y pinch-zoom";
    const o = { passive: true } as const;
    el.addEventListener("pointermove", move, o);
    el.addEventListener("pointerdown", down, o);
    el.addEventListener("pointerleave", leave, o);
    window.addEventListener("pointerup", up, o);
    window.addEventListener("pointercancel", cancel, o);
    window.addEventListener("blur", blur);
    window.addEventListener("scroll", scroll, o);
    return () => {
      cancelAnimationFrame(raf);
      el.style.touchAction = touchAction;
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("blur", blur);
      window.removeEventListener("scroll", scroll);
    };
  }, [root, pointer]);
}
