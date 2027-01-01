"use client";

import * as React from "react";
import { HeiGinMark } from "@heigin/ui";
import { motionConfig } from "@/lib/motion-config";
import { meadow } from "./watercolor-meadow";

type Blade = { x: number; y: number; height: number };

// Sample the painted greens once so the breeze follows the edges of the light.
function meadowBlades(image: HTMLImageElement) {
  const sample = document.createElement("canvas");
  sample.width = sample.height = 381;
  const ctx = sample.getContext("2d");
  if (!ctx) return [];
  ctx.drawImage(image, 0, 0, 381, 381);
  const pixels = ctx.getImageData(0, 0, 381, 381).data;
  const blades: Blade[] = [];
  for (let i = 1; i <= 5400; i++) {
    const x = (i * 137.31) % 762;
    const y = 80 + (i * 193.73) % 620;
    const offset = (Math.floor(y / 2) * 381 + Math.floor(x / 2)) * 4;
    if (pixels[offset]! > 145 && pixels[offset + 1]! > 170 && pixels[offset + 2]! < 177)
      blades.push({ x, y, height: 6 + (i * 7.19) % 10 });
  }
  return blades;
}

// Coordinates are in the 762-unit square painting. The wrists lift before the elbows straighten.
function paint(ctx: CanvasRenderingContext2D, seconds: number, blades: Blade[]) {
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

  const colors = ["#77973555", "#fffedc92", "#b2c64288"];
  for (const [layer, color] of colors.entries()) {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.1;
    for (let i = layer; i < blades.length; i += colors.length) {
      const { x, y, height } = blades[i]!;
      const gust = Math.sin(seconds * 2.35 - x * .021 - y * .009);
      const lean = height * (.2 + .37 * gust + .15 * Math.sin(seconds * 3.6 - y * .06));
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + lean * .18, y - height * .58, x + lean, y - height);
    }
    ctx.stroke();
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
  const painting = React.useRef<HTMLImageElement>(null);
  const { brand } = motionConfig;
  const cfg = motionConfig.watercolorFooter;
  React.useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    const image = painting.current;
    if (!canvas || !ctx || !image) return;
    let blades: Blade[] = [];
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    let visible = false;
    let start = 0;
    const draw = () => {
      window.clearTimeout(timer);
      if (!visible || document.hidden) return;
      paint(ctx, media.matches ? 0 : (performance.now()-start)/1000, blades);
      if (!media.matches) timer = window.setTimeout(draw, 65);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      start = performance.now();
      draw();
    });
    function prepare() {
      if (image?.naturalWidth) blades = meadowBlades(image);
      draw();
    }
    if (image.complete) prepare();
    else image.addEventListener("load", prepare);
    observer.observe(canvas);
    media.addEventListener("change", draw);
    document.addEventListener("visibilitychange", draw);
    return () => {
      image.removeEventListener("load", prepare);
      observer.disconnect();
      window.clearTimeout(timer);
      media.removeEventListener("change", draw);
      document.removeEventListener("visibilitychange", draw);
    };
  }, []);

  return (
    <footer className={className} style={{ background: "#231f1b", color: "#fffcf5", textAlign: "center" }}>
      <div className="mo-meadow">
        <div className="mo-meadow-art" aria-hidden="true">
          <img ref={painting} src={meadow} alt="" width="1254" height="1254" />
          <canvas ref={ref} width="1524" height="1524" />
        </div>
        <div className="mo-meadow-brand">
          {brand.logoSrc ? <img src={brand.logoSrc} alt="" width={32} height={32} /> : <HeiGinMark tile={false} size={32} />}
          {brand.name}
        </div>
        <p>{cfg.headline}<br />{cfg.detail}</p>
        <a href={cfg.href}>{cfg.action}</a>
      </div>
      <style>{`
        .mo-meadow {container-type:inline-size;font-family:var(--hg-font-family-sans,system-ui,sans-serif)}
        .mo-meadow-art {position:relative;height:min(100cqi,clamp(400px,45cqi,740px));overflow:hidden;mask-image:linear-gradient(black 84%,transparent)}
        .mo-meadow-art img,.mo-meadow-art canvas {position:absolute;left:0;top:48%;transform:translateY(-48%);width:100%;height:auto;display:block}
        .mo-meadow-brand {display:flex;align-items:center;justify-content:center;gap:8px;font-size:clamp(23px,3cqi,36px);font-weight:700;letter-spacing:-.045em;line-height:1.2;margin-top:clamp(12px,2cqi,30px)}
        .mo-meadow-brand :is(svg,img) {width:1em;height:1em;object-fit:contain}
        .mo-meadow p {margin:clamp(14px,1.8cqi,24px) 16px clamp(22px,2.6cqi,34px);font-size:clamp(20px,3.2cqi,42px);line-height:1.14;letter-spacing:-.035em;text-wrap:balance}
        .mo-meadow a {display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;border:1px solid;border-radius:7px;color:inherit;text-decoration:none;font-size:14px;text-transform:uppercase;margin-bottom:clamp(28px,4cqi,64px)}
        .mo-meadow a:is(:hover,:focus-visible) {background:#fffcf5;color:#231f1b}
      `}</style>
    </footer>
  );
}
