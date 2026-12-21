---
name: artigo-blog
description: Pesquisa um tema, escreve e prepara um novo artigo para o blog da Dra. Alana (odontopediatria), com SEO para o Google e para as respostas de IA do Google; mostra a prévia e só publica depois da aprovação. Use quando pedirem um novo post/artigo para o blog.
---

# Novo artigo para o blog

O site é estático: tudo que vai ao ar está em `docs/`, publicado a partir do branch `main`.
Os artigos ficam em `docs/blog/blogs.json` e cada um tem a página `docs/blog/<slug>/index.html`.

**Regra de ouro: nunca publicar sem aprovação.** É conteúdo de saúde assinado pela Dra. Alana.
Prepare tudo no branch de trabalho, mostre a prévia e só leve ao `main` depois que o usuário aprovar
explicitamente aquele artigo.

## Objetivo de SEO

Fazer o site aparecer mais no Google, em especial nas buscas locais (as principais consultas no
Search Console são "odontopediatra sjc", "dentista infantil sjc", "odontopediatra perto de mim",
"odontopediatra") e nas respostas de IA do Google (AI Overviews). Para isso, cada artigo deve:

- responder a uma dúvida real que os pais pesquisam, com o título no formato da pergunta;
- trazer a **resposta direta logo no início** (1 a 3 frases no começo do primeiro bloco), antes de aprofundar;
  as respostas de IA costumam citar trechos curtos e objetivos;
- usar subtítulos em forma de pergunta (`<h1>` para seções, `<h2>`/`<h3>` para subseções, igual aos posts atuais);
- ter listas e passos claros, números concretos (idades, quantidades) e linguagem simples;
- ter a seção **"Perguntas frequentes"** com 3 a 5 perguntas em `<h3>` e respostas curtas em `<p>`.
  O título da seção tem de ser exatamente `<h1>Perguntas frequentes</h1>`: o gerador lê essa seção e
  marca as perguntas para o Google (dados estruturados FAQPage) automaticamente;
- citar fontes confiáveis (SBP, ABOPED, Ministério da Saúde, AAPD, EAPD, Cochrane, artigos científicos)
  com números sobrescritos (`<sup>1</sup>`) e a lista em "Referências";
- mencionar **São José dos Campos** de forma natural uma vez, perto do fim
  (ex.: "Se você está em São José dos Campos e tem dúvidas, ..."), sem repetir a cidade à toa;
- ter 1 ou 2 **links internos** para outros artigos do blog (`/blog/<slug>/`) quando fizer sentido,
  e terminar convidando para uma consulta (o template já tem o botão de WhatsApp).

## Passo a passo

1. **Escolher o tema.** Leia `.claude/skills/artigo-blog/pauta.md` e pegue o primeiro tema pendente,
   a menos que a época do ano peça outro (ex.: festas, férias, volta às aulas). Confira em `blogs.json`
   que o assunto ainda não foi coberto.
2. **Pesquisar.** Use a busca na web para confirmar cada informação técnica e achar as referências.
   Não invente fontes, números nem títulos de publicações: se não conseguiu confirmar, reescreva sem
   aquele dado ou avise o usuário. Veja também o que os pais perguntam sobre o tema.
3. **Escrever** no estilo dos artigos existentes (leia um deles em `blogs.json`): tom acolhedor,
   português do Brasil, 1.200 a 1.800 palavras. Campos do objeto em `blogs.json`:
   - `slug`: curto, sem acentos, com a palavra-chave principal;
   - `title`: pergunta que os pais pesquisam, até ~70 caracteres se possível;
   - `description`: 2 a 4 frases. Vira a introdução da página e, resumida em ~155 caracteres, a meta
     description que aparece no Google: por isso a **primeira frase** deve dizer sozinha do que o artigo trata;
   - `date` e `dateModified`: data de hoje (AAAA-MM-DD);
   - `author`: "Dra. Alana Chineider Librelon";
   - `coverImage`: `/blog/images/<slug>.webp`; `coverImageAlt`: descrição da capa;
   - `categories`: 1 a 3, reaproveitando as existentes quando servirem (Prevenção, Bebês, Trauma, ...);
   - `readingTimeMinutes`: palavras ÷ 200, arredondado;
   - `content`: HTML numa linha só.
   Insira o artigo no **início** do array `articles`, mantendo o arquivo com `JSON.stringify(dados, null, 2)`
   (sem quebra de linha no final).
4. **Capa:**
   `node scripts/capa-blog/gerar-capa.js <slug> "<Categoria>" "<Título|*destaque*|linha 3>" "<Subtítulo|linha 2>"`
   Mantenha o título centralizado e curto (até 3 linhas); confira a imagem gerada.
5. **Página e sitemap:** `node scripts/gerar-pagina-artigo.js <slug>`.
   **Não** use `npm run generate-blog`: ele usa outro template e reescreve todos os artigos.
   Depois, `git status` deve mostrar só `blogs.json`, `sitemap.xml`, a capa e a pasta do novo artigo.
6. **Prévia:** sirva `docs/` localmente (`python3 -m http.server` dentro de `docs/`), abra
   `/blog/<slug>/` e `/blog/` com o Playwright, confira que não há erros no console e tire um print
   da página inteira. Mande o print ao usuário com um resumo: tema e por que foi escolhido, título,
   tópicos, fontes e qualquer informação que você não conseguiu confirmar.
7. **Guardar sem publicar:** faça commit no branch de trabalho (`blog: novo artigo - <título>`) e
   dê push nesse branch. Marque o tema como feito em `pauta.md` no mesmo commit.
8. **Publicar só com aprovação:** quando o usuário aprovar, leve o commit ao `main`
   (`git fetch origin main`, confira que é fast-forward, `git push origin HEAD:main`).
   Se pedirem ajustes, refaça a prévia antes.
