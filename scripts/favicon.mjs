// Draw public/favicon.svg: one loop of thread (the same prolate trochoid as the rail loops) on a small yellow disc.
// node scripts/favicon.mjs [angle b a/b cx cy tail]   defaults are the shipped icon
import { writeFileSync } from 'node:fs';
const [ang, b, ar, cx, cy, tail] = (process.argv.length > 2 ? process.argv.slice(2) : [32, 6.4, 0.32, 14.6, 18.4, 8.2]).map(Number);
const th = (ang * Math.PI) / 180, dir = [Math.cos(th), Math.sin(th)], nrm = [dir[1], -dir[0]];
const a = ar * b, n = 40, f = (v) => Math.round(v * 10) / 10;
const P = (al, ac) => [cx + dir[0] * al + nrm[0] * ac, cy + dir[1] * al + nrm[1] * ac];
const pts = [P(-a * Math.PI - tail, 0)];
for (let i = 0; i <= n; i++) { const t = -Math.PI + (2 * Math.PI * i) / n; pts.push(P(a * t - b * Math.sin(t), b * (1 + Math.cos(t)))); }
pts.push(P(a * Math.PI + tail, 0));
const d = 'M' + pts.map((p) => f(p[0]) + ' ' + f(p[1])).join('L');
writeFileSync('public/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="15.5" fill="#fbe09f"/><path d="${d}" fill="none" stroke="#0d0d0d" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>\n`);
