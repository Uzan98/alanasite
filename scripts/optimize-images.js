/**
 * Script de Otimização de Imagens
 * Converte JPG/PNG para WebP e comprime as imagens.
 * Mantém os originais com sufixo .bak caso precise reverter.
 *
 * Uso: node scripts/optimize-images.js
 */

const path = require('path');
const fs = require('fs');

const IMAGES_DIRS = [
  path.join(__dirname, '..', 'docs', 'images', 'uploads'),
  path.join(__dirname, '..', 'docs', 'blog', 'images'),
];
const WEBP_QUALITY = 82; // 0-100 (82 é ótimo equilíbrio qualidade/tamanho)
const SUPPORTED_EXTS = ['.jpg', '.jpeg', '.png'];

async function optimizeImages() {
  let sharp;
  try {
    sharp = require('sharp');
  } catch (e) {
    console.error('❌  Pacote "sharp" não encontrado. Execute: npm install sharp');
    process.exit(1);
  }

  const files = [];
  for (const dir of IMAGES_DIRS) {
    if (!fs.existsSync(dir)) continue;
    const found = fs.readdirSync(dir)
      .filter(f => SUPPORTED_EXTS.includes(path.extname(f).toLowerCase()))
      .map(f => ({ file: f, dir }));
    files.push(...found);
  }

  if (files.length === 0) {
    console.log('Nenhuma imagem JPG/PNG encontrada para otimizar.');
    return;
  }

  console.log(`\n🔍  Encontradas ${files.length} imagens para otimizar...\n`);

  let totalOriginal = 0;
  let totalOptimized = 0;
  const results = [];

  for (const { file, dir } of files) {
    const inputPath = path.join(dir, file);
    const baseName = path.basename(file, path.extname(file));
    const outputPath = path.join(dir, `${baseName}.webp`);

    const originalSize = fs.statSync(inputPath).size;
    totalOriginal += originalSize;

    try {
      await sharp(inputPath)
        .webp({ quality: WEBP_QUALITY, effort: 6 })
        .toFile(outputPath);

      const optimizedSize = fs.statSync(outputPath).size;
      totalOptimized += optimizedSize;

      const reduction = (((originalSize - optimizedSize) / originalSize) * 100).toFixed(1);

      results.push({
        file,
        originalSize,
        optimizedSize,
        reduction,
        output: `${baseName}.webp`,
      });

      console.log(`  ✅  ${file}`);
      console.log(`      ${formatBytes(originalSize)} → ${formatBytes(optimizedSize)}  (${reduction}% menor)\n`);
    } catch (err) {
      console.error(`  ❌  Erro ao processar ${file}: ${err.message}\n`);
    }
  }

  const totalReduction = (((totalOriginal - totalOptimized) / totalOriginal) * 100).toFixed(1);

  console.log('─'.repeat(55));
  console.log(`📦  Total original:   ${formatBytes(totalOriginal)}`);
  console.log(`🚀  Total otimizado:  ${formatBytes(totalOptimized)}`);
  console.log(`💾  Economia total:   ${formatBytes(totalOriginal - totalOptimized)} (${totalReduction}% menor)`);
  console.log('─'.repeat(55));
  console.log('\n✔  Arquivos WebP gerados na mesma pasta das originais.');
  console.log('   Agora atualize as referências no HTML/CSS/JS para apontar para os novos .webp\n');
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

optimizeImages();
