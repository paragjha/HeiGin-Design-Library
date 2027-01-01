// Each scene occupies a 60 by 16 terminal dot matrix.
const noise = (x: number, y: number) => {
  const n = Math.sin(x * 37.17 + y * 19.3) * 4731;
  return n - Math.floor(n);
};

export function paintSpace(ctx: CanvasRenderingContext2D, scene: string, p: number, time: number) {
  ctx.clearRect(0, 0, 480, 128);
  const done = p === 1;
  const beat = Math.floor(time * 12);
  const dot = (x: number, y: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(4 + Math.round(x) * 8, 4 + Math.round(y) * 8, 3.65, 0, 2 * Math.PI);
    ctx.fill();
  };
  const stars = scene === "Black hole" ? 40 : 14;
  for (let i = 0; i < stars; i++) {
    const a = 0.18 + 0.54 * noise(i, 17) + 0.12 * Math.sin(time * 3 + i);
    dot(59 * noise(i, stars + scene.charCodeAt(0)), 15 * noise(i, 8), "rgba(220,216,245," + a + ")");
  }
  for (let y = 0; y < 16; y++) for (let x = 0; x < 60; x++) {
    const u = x - 29, v = y - 7.5;
    const r = Math.hypot(u, v);
    const n = noise(x, y);
    const flicker = noise(x - beat, y);
    switch (scene) {
      case "Moon": {
        const dx = x - Math.round(10 + 41 * p);
        const d = Math.hypot(dx, v);
        if (d < 6.9) {
          const lit = dx >= (1 - 2 * p) * Math.sqrt(49 - v * v);
          const shade = n * 2 + v / 7;
          dot(x,y,lit ? (shade > 1.7 ? "#d3cebc" : shade > 0.7 ? "#ebe7d7" : "#fffdeb") : n > .6 ? "#4c4a5c" : "#3b3b4b");
        } else if (done && d > 7.8 && d < 9 && flicker > .55) dot(x,y,"#fffbd6");
        break;
      }
      case "Eclipse": {
        const d = Math.hypot(u + 14 * (1-p), v);
        if (d < 6.2) break;
        if (done) {
          if (r < 7.8 || (flicker < .78 - r / 51 && r < 26 + 4 * Math.sin(time * 6 + y)))
            dot(x,y,r < 8 ? "#fff" : r < 11 ? "#fff1dd" : r < 16 ? "#ffc58b" : "#ef8a38");
        } else if (d < 7) dot(x,y,"#615e66");
        else if (r < 6.8 || (r < 10 && r > 7 && Math.cos(Math.atan2(v,u)*12) > .88))
          dot(x,y, u < 0 ? "#55463a" : n > .45 ? "#ffcc48" : "#ffab35");
        break;
      }
      case "Saturn": {
        const h = v + .18 * u;
        const radius = Math.hypot(u, h * 2.9);
        const arc = (Math.atan2(h * 2.9,u) + Math.PI) / (2 * Math.PI);
        const ring = (radius < 25 && radius > 20 || radius < 16 && radius > 8) && arc <= p;
        if (ring && (h >= 0 || r > 6)) dot(x,y, radius < 16 ? "#ffe2aa" : n > .55 ? "#d0b797" : "#ac9983");
        else if (r < 6) dot(x,y,u + n * 3 < 0 ? "#de9147" : u < 3 ? "#b06b31" : "#834724");
        break;
      }
      case "Black hole": {
        const width = 7 + 22*p;
        const band = Math.abs(v + .04*u - 1) < (1 + p*3) * Math.cos(u/width * 1.45);
        const halo = Math.abs(Math.hypot(u,v + 1) - 5.2) < 1.1;
        if (done && Math.abs(u) < 1.4 && Math.abs(v)>5 && flicker > .22) dot(x,y,"#bde6ff");
        else if (halo && v < 1) dot(x,y,n > .55 ? "#fff3c9" : "#ffc488");
        else if ((band && Math.abs(u)<width && (r>5 || v>1) && flicker>.25) || (halo && v>=1))
          dot(x,y,r < 11 ? "#ffab84" : r < 19 ? "#d85f48" : "#b53321");
        break;
      }
      case "Comet": {
        const dx = x - Math.round(5 + 47*p);
        const dy = v - 1.7 * Math.sin(p*5);
        const d = Math.hypot(dx,dy);
        if (d < 3.8) dot(x,y,"#fff");
        else if (done && d < 7 && flicker > .52) dot(x,y,n > .5 ? "#fff8cd" : "#ffcb48");
        else if (dx < 0 && Math.abs(dy - Math.sin(dx*.18+time*4+y)*1.75) < 3 && flicker > -dx/75)
          dot(x,y,dx > -7 ? "#afe8ff" : dx > -19 ? "#72a7d8" : "#396eb2");
        break;
      }
      case "Landing":
        if (y === 15 && (x >= 37 || x%3)) dot(x,y,x >= 37 ? "#98969e" : "#46454d");
        if (done && y > 11 && Math.abs(x-49)<11 && flicker < .55 - (15-y)*.1) dot(x,y,"#aaa9a3");
    }
  }
  if (scene !== "Landing") return;
  const angle = (1-p)**2 * 1.25;
  for (let j=-4; j<=6; j++) {
    const w = j === -4 ? .5 : j >= 3 && j<=4 ? 3.5 : 1.5;
    for (let i=-w; i<=w; i++) {
      if (j>4 && (done || noise(i,beat+j)<.25)) continue;
      dot(4 + p*45 + i*Math.cos(angle) - j*Math.sin(angle), 6+4*p + j*Math.cos(angle)+i*Math.sin(angle),
        j < -2 ? "#ee4650" : j>4 ? "#ffb34a" : j>=3 ? "#9494a3" : i>0 ? "#fff" : "#ceceda");
    }
  }
}
