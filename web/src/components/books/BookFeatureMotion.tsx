"use client";

import { useEffect } from "react";

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x: number) => 1 - Math.pow(1 - x, 3);

/**
 * The feature's one move: as the section scrolls in, the book turns from its
 * spine to face the reader, and the light comes up. With a mouse, it also leans
 * a little toward the pointer. Only transform and opacity change, and only
 * while the section is on screen.
 */
export default function BookFeatureMotion() {
  useEffect(() => {
    const sec = document.querySelector<HTMLElement>(".feature");
    const book = sec?.querySelector<HTMLElement>(".feature__3d");
    if (!sec || !book) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      sec.classList.add("is-still");
      return;
    }
    const fine = matchMedia("(pointer: fine)").matches;
    let raf = 0,
      visible = false,
      px = 0,
      py = 0, // pointer target (-1..1)
      lx = 0,
      ly = 0, // pointer, eased
      last = "";

    const tick = () => {
      raf = 0;
      if (!visible) return;
      const r = sec.getBoundingClientRect();
      const vh = innerHeight;
      // 0 as the section's top enters the bottom of the screen, 1 when it's 40% up
      const p = ease(clamp((vh - r.top) / (vh * 0.6)));
      lx += (px - lx) * 0.08;
      ly += (py - ly) * 0.08;
      const ry = -64 + 50 * p + lx * 8;
      const rx = 7 - 4 * p - ly * 5;
      const y = (1 - p) * 40;
      const key = `${ry.toFixed(2)}|${rx.toFixed(2)}|${y.toFixed(1)}`;
      if (key !== last) {
        last = key;
        book.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
        book.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
        book.style.translate = `0 ${y.toFixed(1)}px`;
        sec.style.setProperty("--lit", p.toFixed(3));
      }
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(tick);
    });
    io.observe(sec);

    const onMove = (e: PointerEvent) => {
      const r = sec.getBoundingClientRect();
      px = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
      py = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
    };
    const onLeave = () => {
      px = 0;
      py = 0;
    };
    if (fine) {
      sec.addEventListener("pointermove", onMove, { passive: true });
      sec.addEventListener("pointerleave", onLeave);
    }
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      sec.removeEventListener("pointermove", onMove);
      sec.removeEventListener("pointerleave", onLeave);
    };
  }, []);
  return null;
}
