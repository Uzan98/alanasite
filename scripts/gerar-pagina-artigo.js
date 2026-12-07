#!/usr/bin/env node
// ============================================================
// gerar-pagina-artigo.js
// Gera a página de UM artigo do blog (e atualiza o sitemap.xml)
// usando exatamente o mesmo template do painel admin (server.js),
// sem reescrever os outros artigos já publicados.
//
// USO:
//   node scripts/gerar-pagina-artigo.js <slug> [<slug> ...]
//
// O artigo precisa já estar em docs/blog/blogs.json.
// (O script antigo generate-blog-pages.js usa outro template e
//  reescreve todas as páginas; prefira este.)
// ============================================================

const fs   = require('fs');
const path = require('path');

const slugs = process.argv.slice(2);
if (!slugs.length) {
  console.error('Uso: node scripts/gerar-pagina-artigo.js <slug> [<slug> ...]');
  process.exit(1);
}

const ROOT       = path.join(__dirname, '..');
const SITE_URL   = 'https://draalanalibrelon.com.br';
const DOCS_DIR   = path.join(ROOT, 'docs');
const BLOG_DIR   = path.join(DOCS_DIR, 'blog');
const BLOGS_JSON = path.join(BLOG_DIR, 'blogs.json');
const SITEMAP    = path.join(DOCS_DIR, 'sitemap.xml');
function lerJson(c) { return JSON.parse(fs.readFileSync(c, 'utf-8')); }

// Reaproveita as funções do server.js sem iniciar o servidor.
const src = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf-8');
const ini = src.indexOf('// ---------- Gerador de páginas do blog ----------');
const fimFn = src.indexOf('function regenerarPaginasDoArtigo');
const fim = src.indexOf('\n}\n', fimFn) + 3;
if (ini < 0 || fimFn < 0) {
  console.error('Não encontrei o gerador de páginas em server.js.');
  process.exit(1);
}

const dados = lerJson(BLOGS_JSON);
const faltando = slugs.filter(s => !(dados.articles || []).some(a => a.slug === s));
if (faltando.length) {
  console.error('Slug(s) não encontrados em blogs.json:', faltando.join(', '));
  process.exit(1);
}

eval(src.slice(ini, fim) + '\nregenerarPaginasDoArtigo(slugs);');
slugs.forEach(s => console.log(`✅ Gerado: docs/blog/${s}/index.html`));
console.log('✅ sitemap.xml atualizado');
