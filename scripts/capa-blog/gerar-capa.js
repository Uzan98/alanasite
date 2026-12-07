#!/usr/bin/env node
// ============================================================
// gerar-capa.js
// Gera a imagem de capa de um artigo (2752x1536, WebP) a partir
// de scripts/capa-blog/modelo.html, nas cores do site.
//
// USO:
//   node scripts/capa-blog/gerar-capa.js <slug> "<etiqueta>" "<título>" "<subtítulo>"
//
// No título e no subtítulo, use "|" para quebrar linha e *texto*
// para destacar em rosa. Exemplo:
//   node scripts/capa-blog/gerar-capa.js bruxismo-infantil "Hábitos" \
//     "Criança range|*os dentes*|dormindo?" "Quando é normal|e quando investigar"
//
// Saída: docs/blog/images/<slug>.webp
// Requer Playwright (já instalado no ambiente de nuvem) e, para o
// WebP, o pacote sharp (npm install) ou Python com Pillow.
// ============================================================

const fs   = require('fs');
const path = require('path');
const os   = require('os');
const { execFileSync } = require('child_process');

const [slug, etiqueta, titulo, subtitulo] = process.argv.slice(2);
if (!slug || !etiqueta || !titulo || !subtitulo) {
  console.error('Uso: node scripts/capa-blog/gerar-capa.js <slug> "<etiqueta>" "<título>" "<subtítulo>"');
  process.exit(1);
}

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fmt = s => esc(s).replace(/\*(.+?)\*/g, '<span>$1</span>').split('|').join('<br>');

const ROOT   = path.join(__dirname, '..', '..');
const modelo = fs.readFileSync(path.join(__dirname, 'modelo.html'), 'utf-8')
  .replace('{{ETIQUETA}}', esc(etiqueta))
  .replace('{{TITULO}}', fmt(titulo))
  .replace('{{SUBTITULO}}', fmt(subtitulo));

const tmpDir  = fs.mkdtempSync(path.join(os.tmpdir(), 'capa-'));
const htmlTmp = path.join(tmpDir, 'capa.html');
const pngTmp  = path.join(tmpDir, 'capa.png');
const saida   = path.join(ROOT, 'docs', 'blog', 'images', `${slug}.webp`);
fs.writeFileSync(htmlTmp, modelo, 'utf-8');

(async () => {
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1376, height: 768 }, deviceScaleFactor: 2 });
  await page.goto('file://' + htmlTmp);
  await page.waitForTimeout(300);
  await page.screenshot({ path: pngTmp });
  await browser.close();

  try {
    await require('sharp')(pngTmp).webp({ quality: 82 }).toFile(saida);
  } catch (e) {
    execFileSync('python3', ['-c',
      'import sys; from PIL import Image; Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2], "WEBP", quality=82)',
      pngTmp, saida]);
  }
  console.log('✅ Capa gerada:', path.relative(ROOT, saida));
  console.log('   Prévia em PNG:', pngTmp);
})().catch(err => { console.error(err); process.exit(1); });
