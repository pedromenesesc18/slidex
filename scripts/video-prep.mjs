#!/usr/bin/env node
// Prepara um vídeo para o deck: tira as tarjas, acha os cortes, gera folha de contato e
// codifica em 720p H.264 leve (cabe no HTML único), com pôster.
//
//   node scripts/video-prep.mjs <video> <deck>/assets/nome.mp4 [--crop auto|none|W:H:X:Y]
//        [--height 720] [--crf 27] [--every 5] [--scene 0.3]
//
// Saída: o .mp4, o pôster (nome-poster.jpg) e, ao lado do vídeo de origem, <nome>-contato.png
// (um quadro a cada --every s, com o tempo) e a lista de cortes de cena. Use os cortes e as
// legendas que aparecem no vídeo para montar data-chapters="0|t1|t2|…|fim".
// Gravações de tela costumam ter tarjas cinza (não pretas): o modo auto detecta colunas/linhas
// uniformes nas bordas, não só preto.
import { execFileSync, spawnSync } from 'node:child_process';
import path from 'node:path';
import { mkdirSync, rmSync, readdirSync, statSync, readFileSync } from 'node:fs';
import { parseArgs, loadPlaywright, launchBrowser } from './lib.mjs';

const args = parseArgs(process.argv.slice(2));
const [src, dst] = args._;
if (!src || !dst) { console.error('Uso: node scripts/video-prep.mjs <video> <saida.mp4> [--crop auto]'); process.exit(1); }
const sh = (cmd, a, opts = {}) => execFileSync(cmd, a, { encoding: opts.binary ? 'buffer' : 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });

// 1. Dados do vídeo (já com a rotação aplicada)
const dur = Number(sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]).trim());
const probeFrame = sh('ffmpeg', ['-v', 'error', '-ss', String(dur * 0.3), '-i', src, '-frames:v', '1', '-vf', 'scale=480:-2,format=gray', '-f', 'rawvideo', '-'], { binary: true });
// Tamanho exibido (com a rotação aplicada): o cabeçalho de um quadro PPM traz "P6 W H 255".
const ppm = sh('ffmpeg', ['-v', 'error', '-ss', String(dur * 0.3), '-i', src, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'ppm', '-'], { binary: true });
const [W, H] = ppm.subarray(0, 40).toString('latin1').split(/\s+/).slice(1, 3).map(Number);
const sw = 480; const shh = Math.round(probeFrame.length / sw);

// 2. Tarjas: colunas/linhas de borda quase uniformes
function detectCrop() {
  const px = (x, y) => probeFrame[y * sw + x];
  const colFlat = (x) => { let s = 0; let s2 = 0; for (let y = 0; y < shh; y++) { const v = px(x, y); s += v; s2 += v * v; } const m = s / shh; return Math.sqrt(s2 / shh - m * m) < 6; };
  const rowFlat = (y) => { let s = 0; let s2 = 0; for (let x = 0; x < sw; x++) { const v = px(x, y); s += v; s2 += v * v; } const m = s / sw; return Math.sqrt(s2 / sw - m * m) < 6; };
  let l = 0; while (l < sw / 3 && colFlat(l)) l++;
  let r = sw - 1; while (r > (sw * 2) / 3 && colFlat(r)) r--;
  let t = 0; while (t < shh / 3 && rowFlat(t)) t++;
  let b = shh - 1; while (b > (shh * 2) / 3 && rowFlat(b)) b--;
  const k = W / sw;
  const cw = Math.round(((r - l + 1) * k) / 2) * 2; const ch = Math.round(((b - t + 1) * (H / shh)) / 2) * 2;
  return (cw >= W - 4 && ch >= H - 4) ? null : `${cw}:${ch}:${Math.round(l * k)}:${Math.round(t * (H / shh))}`;
}
const cropArg = String(args.crop || 'auto');
const crop = cropArg === 'none' ? null : cropArg === 'auto' ? detectCrop() : cropArg;
const vfBase = crop ? `crop=${crop},` : '';

// 3. Cortes de cena
// showinfo escreve no stderr; spawnSync captura os dois fluxos sem lançar erro.
const scene = spawnSync('ffmpeg', ['-i', src, '-an', '-vf', `${vfBase}scale=320:-2,fps=10,select='gt(scene,${args.scene || 0.3})',showinfo`, '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 26 });
const cuts = [...String(scene.stderr).matchAll(/pts_time:([0-9.]+)/g)].map((m) => Number(Number(m[1]).toFixed(1)));

// 4. Folha de contato (um quadro a cada N s)
const every = Number(args.every || 5);
const tmp = path.join(path.dirname(path.resolve(dst)), `.contato-${Date.now()}`);
mkdirSync(tmp, { recursive: true });
sh('ffmpeg', ['-v', 'error', '-i', src, '-vf', `fps=1/${every},${vfBase}scale=320:-2`, path.join(tmp, 'q%03d.jpg')]);
const quadros = readdirSync(tmp).filter((f) => f.endsWith('.jpg')).sort();
const base = path.join(path.dirname(path.resolve(src)), path.basename(src).replace(/\.[^.]+$/, ''));
const { chromium } = loadPlaywright();
const browser = await launchBrowser(chromium);
const page = await browser.newPage({ viewport: { width: 1920, height: 400 } });
await page.setContent(`<body style="margin:0;background:#fff;font:14px sans-serif;display:grid;grid-template-columns:repeat(6,320px);gap:0">${quadros.map((f, i) => `<figure style="margin:0"><div style="padding:2px 4px">${i * every}s</div><img src="data:image/jpeg;base64,${readFileSync(path.join(tmp, f)).toString('base64')}" style="width:320px;display:block"></figure>`).join('')}</body>`, { waitUntil: 'load' });
await page.screenshot({ path: `${base}-contato.png`, fullPage: true });
await browser.close();
rmSync(tmp, { recursive: true, force: true });

// 5. Codificação: 720p H.264, GOP de 1 s (voltar e pular capítulos ficam rápidos), faststart
const h = Number(args.height || 720);
mkdirSync(path.dirname(path.resolve(dst)), { recursive: true });
sh('ffmpeg', ['-v', 'error', '-y', '-i', src, '-vf', `${vfBase}scale=-2:${h}:flags=lanczos,fps=30`, '-c:v', 'libx264', '-preset', 'slow', '-crf', String(args.crf || 27), '-g', '30', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', dst]);
const poster = dst.replace(/\.mp4$/, '-poster.jpg');
sh('ffmpeg', ['-v', 'error', '-y', '-ss', '1', '-i', dst, '-frames:v', '1', '-q:v', '3', poster]);
const mb = (statSync(dst).size / 1e6).toFixed(1);

console.log(`origem ${W}×${H}, ${dur.toFixed(1)} s · tarjas: ${crop ? `recorte ${crop}` : 'nenhuma'}`);
console.log(`cortes de cena: ${cuts.join(' ') || '—'}`);
console.log(`contato: ${base}-contato.png (um quadro a cada ${every} s; procure as legendas de cada trecho)`);
console.log(`→ ${dst} (${mb} MB) e ${poster}`);
console.log(`Próximo passo: <video src="assets/${path.basename(dst)}" poster="assets/${path.basename(poster)}" muted playsinline preload="auto" data-chapters="0|…|${dur.toFixed(1)}">`);
