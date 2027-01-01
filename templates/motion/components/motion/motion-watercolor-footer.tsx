"use client";

import * as React from "react";
import { motionConfig } from "@/lib/motion-config";
import { meadow } from "./watercolor-meadow";

// Coordinates are in the 762-unit square painting. The wrists lift before the elbows straighten.
function paint(ctx: CanvasRenderingContext2D, seconds: number) {
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, 762, 762);
  const t = seconds % 7.93;
  const ease = (x: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, x)))) / 2;
  const lift = ease((t - 3.45)/1.25) - ease((t - 6.5)/1.15);
  const bend = Math.sin(lift * Math.PI);
  const lean = -13 * lift + 2 * Math.sin(t * 3);
  const path = (shape: string, fill: string) => {
    ctx.fillStyle = fill;
    ctx.fill(new Path2D(shape));
  };
  const stroke = (shape: string, ink: string, width: number) => {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = width;
    ctx.strokeStyle = ink;
    ctx.stroke(new Path2D(shape));
  };

  // Short gusts catch individual blades in the light.
  for (let i=0; i<450; i++) {
    const x = 153 + (i*137.31)%573;
    const y = 450 - (x-153)*.38 + 51*Math.sin(i*48);
    const wind = Math.sin(3*seconds + x*.025 + y*.01);
    stroke(`M${x} ${y} q0 -5 ${wind*5} -9`, i%3 ? "#838b361f" : "#fffddc6b", 1);
  }
  ctx.save();
  ctx.translate(449, 346);
  ctx.globalAlpha = .93;
  ctx.shadowColor = "#53662588";
  ctx.shadowBlur = 17;
  ctx.shadowOffsetY = 9;
  path("M0 43 Q-3 70 35 71 Q57 66 65 41 L35 27Z", "#7289ac");
  ctx.shadowBlur = ctx.shadowOffsetY = 0;
  path("M5 54 Q11 66 35 61 L51 46 L65 43 Q61 59 40 70 L29 66 L18 69Z", "#98afc8");
  stroke("M18 62 Q29 66 35 72 L45 66 M48 61 L57 53", "#edf0df", 2);
  function arm(far: boolean) {
    const side = far ? 1 : -1;
    const shoulder = (far ? 39 : 9) + lean*.6;
    const elbow = shoulder + side * (6 + bend*13) - lift*6;
    const hand = (far ? 47 : 35) * (1-lift) + (far ? 19 : -13)*lift + side*bend*12;
    const y = (far ? 31 : 44) * (1-lift) - (far ? 52 : 45)*lift - bend*11 + Math.sin(seconds*18+side)*1.1;
    const joint = 42 - lift*61 - bend*7;
    stroke(`M${shoulder} ${22-8*lift} L${elbow} ${joint}`, "#efc5a2", 11);
    stroke(`M${elbow} ${joint} L${hand} ${y} l${-4*lift} -2`, "#ffdfc2", 7);
    stroke(`M${shoulder} ${21-8*lift} L${elbow} ${joint}`, "#ffdbb9", 6);
  }
  arm(true);
  ctx.save();
  ctx.translate(14,47);
  ctx.rotate(lean*.022);
  ctx.translate(-14,-47);
  path("M2 48 Q3 15 13 12 Q26 5 38 15 L43 41 Q25 56 2 48", "#fffaf0");
  path("M5 48 L12 24 L22 42 L33 35 L37 46Z", "#e9e4dd");
  ctx.translate(27,10-8*lift);
  ctx.rotate(-lift*.95);
  path("M-9 -1 Q-12 10 1 17 Q10 14 10 1Z", "#f6cfac");
  path("M-10 4 Q-14 0 -9 -4 Q-10 -9 -5 -8 Q-2 -13 2 -9 Q8 -11 9 -6 Q15 -3 10 1 L7 6 L2 5 L0 9 L-5 7 L-8 9Z", "#574944");
  stroke("M-8 -4 Q-3 -10 2 -6", "#79695c", 2);
  ctx.restore();
  path("M20 49 L45 33 L66 40 L39 56Z", "#dad7cf");
  for (let i=0;i<4;i++) stroke(`M${25+i*3} ${48+i} l18 -11`, "#77757b", 1);
  arm(false);
  path("M38 56 L35 39 L70 19 L65 40Z", "#77737b");
  path("M39 54 L36 40 L69 20 L64 39Z", "#c5c3bc");
  stroke("M51 39 l2 -2", "#fff9e4", 2);
  ctx.restore();
}

export function MotionWatercolorFooter({ className }: { className?: string }) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const cfg = motionConfig.watercolorFooter;
  React.useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    let visible = false;
    let start = 0;
    const draw = () => {
      window.clearTimeout(timer);
      if (!visible || document.hidden) return;
      paint(ctx, media.matches ? 0 : (performance.now()-start)/1000);
      if (!media.matches) timer = window.setTimeout(draw, 65);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      start = performance.now();
      draw();
    });
    observer.observe(canvas);
    media.addEventListener("change", draw);
    document.addEventListener("visibilitychange", draw);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      media.removeEventListener("change", draw);
      document.removeEventListener("visibilitychange", draw);
    };
  }, []);

  return (
    <footer className={className} style={{ background: "#231f1b", color: "#fffcf5", textAlign: "center" }}>
      <div className="mo-meadow">
        <div aria-hidden="true" style={{ position: "relative" }}>
          <img src={meadow} alt="" width="1254" height="1254" />
          <canvas ref={ref} width="1524" height="1524" />
        </div>
        <div className="mo-meadow-brand">
          <svg aria-hidden="true" viewBox="0 0 36 32" width="34" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
            <path d="M32 28 Q20 28 28 17 Q37 14 31 7 L25 3 Q21 1 17 7 Q0 16 3 26 Q4 29 20 28 Q17 13 4 26 M23 8h.5"/>
          </svg>
          {cfg.brand}
        </div>
        <p>{cfg.headline}<br/>{cfg.detail}</p>
        <a href={cfg.href}>{cfg.action}</a>
      </div>
      <style>{`
        .mo-meadow {container-type:inline-size;max-width:762px;margin:auto;font-family:"DM Sans Variable","Avenir Next",sans-serif}
        .mo-meadow img,.mo-meadow canvas {width:100%;height:auto;display:block}
        .mo-meadow img {mask-image:linear-gradient(black 92%,transparent)}
        .mo-meadow canvas {position:absolute;inset:0}
        .mo-meadow-brand {display:flex;align-items:center;justify-content:center;gap:1.2cqi;font-size:5.25cqi;font-weight:700;letter-spacing:-.045em;line-height:1.2;margin-top:2.7cqi}
        .mo-meadow-brand svg {width:4.7cqi}
        .mo-meadow p {margin:2.7cqi auto 5.7cqi;font-size:5.25cqi;line-height:1.09;letter-spacing:-.026em;text-wrap:balance;max-width:94%;transform:scaleX(1.065)}
        .mo-meadow a {display:inline-flex;align-items:center;justify-content:center;min-height:max(44px,6.4cqi);padding:0 1.85cqi;border:1.3px solid;border-radius:1cqi;color:inherit;text-decoration:none;font-size:max(12px,2.18cqi);text-transform:uppercase;margin-bottom:6.6cqi}
        .mo-meadow a:is(:hover,:focus-visible) {background:#fffcf5;color:#231f1b}
      `}</style>
    </footer>
  );
}
