"use client";
import { useEffect } from "react";

// Motor mínimo de los momentos de diseño, uno para toda la web.
// - Cada [data-momento] recibe --p: 0 cuando entra por abajo, 1 cuando sale por arriba.
// - data-visible="1" mientras está en pantalla (para revelados con CSS).
// - html[data-movimiento="reducido"] si la persona pidió menos movimiento: las escenas deben quedarse quietas.
// - ?momentos=1 marca cada momento con su nombre y su tipo (guía de diseño).
export default function MomentosMotor() {
  useEffect(() => {
    const root = document.documentElement;
    const q = new URLSearchParams(window.location.search).get("momentos");
    if (q === "1") sessionStorage.setItem("um-guia", "1");
    if (q === "0") sessionStorage.removeItem("um-guia");
    if (sessionStorage.getItem("um-guia")) root.dataset.guia = "momentos";
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const setMov = () => { root.dataset.movimiento = mq.matches ? "reducido" : "normal"; };
    setMov(); mq.addEventListener("change", setMov);

    const vivos = new Set<HTMLElement>();
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const el = e.target as HTMLElement;
      if (e.isIntersecting) { vivos.add(el); el.dataset.visible = "1"; } else { vivos.delete(el); el.dataset.visible = "0"; }
    }), { threshold: 0 });
    const observar = () => document.querySelectorAll<HTMLElement>("[data-momento]").forEach((el) => io.observe(el));
    observar();
    const mo = new MutationObserver(observar);
    mo.observe(document.body, { childList: true, subtree: true });

    let raf = 0;
    const tick = () => {
      raf = 0;
      const h = window.innerHeight;
      vivos.forEach((el) => {
        const r = el.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (h - r.top) / (h + r.height)));
        el.style.setProperty("--p", p.toFixed(4));
      });
    };
    const pedir = () => { if (!raf) raf = requestAnimationFrame(tick); };
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    pedir();
    return () => { io.disconnect(); mo.disconnect(); mq.removeEventListener("change", setMov); window.removeEventListener("scroll", pedir); window.removeEventListener("resize", pedir); cancelAnimationFrame(raf); };
  }, []);
  return null;
}
