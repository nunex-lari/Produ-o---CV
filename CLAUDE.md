# USET · Painel de Produção — guia para o Claude Code

Painel web da **comunicação visual da Uset** (empresa de stands modulares para eventos). Os funcionários acompanham e atualizam a produção de cada item por etapa. Os administradores cadastram eventos, stands e itens, autorizam refações e acompanham gastos e desempenho.

- **No ar:** https://uset-producao-cv.web.app
- **Repositório:** github.com/nunex-lari/Produ-o---CV (branch `main`)
- **Firebase:** projeto `uset-producao-cv` (plano Spark gratuito), Firestore em `southamerica-east1`
- **Administradores:** `larissa_fcncavalcante@hotmail.com` (dona do projeto) e `vinicius.santos.dgn@gmail.com` (chefe)
- **Idioma:** toda a interface, as mensagens e os commits em **português do Brasil**

## Como publicar

| O que mudou | Como vai para o ar |
|---|---|
| `public/*` (site) | `git push` na `main` → GitHub Actions (`.github/workflows/firebase-deploy.yml`) publica no Hosting sozinho em ~1 min. O segredo `FIREBASE_SERVICE_ACCOUNT` já está configurado. Se o push não disparar o Actions (acontece com envios feitos por token de app), dispare à mão: `gh api -X POST repos/nunex-lari/Produ-o---CV/actions/workflows/firebase-deploy.yml/dispatches -f ref=main`. |
| `firestore.rules` | **Não** vai pelo Actions. Publique com `firebase deploy --only firestore:rules` ou cole no Console (Firestore → Regras → Publicar). Publique as regras **antes** do site quando o site depender delas. |

Depois de publicar, confira se a versão nova está no ar com `fetch('/app.js',{cache:'no-store'})` e procure algum trecho novo. O `firebase.json` manda `Cache-Control: no-cache` em tudo, e o `app.js` recarrega o `<style>` do `index.html` se o navegador abriu uma cópia antiga.

## Stack e estrutura

HTML, CSS e JavaScript puros, **sem build e sem npm**. O SDK do Firebase **10.12.2** é carregado por `import()` dinâmico do gstatic dentro do `app.js`.

```
public/index.html          todo o CSS (num <style>) + #app e #M (modal) + scripts
public/app.js              toda a lógica (script clássico: funções no escopo global,
                           porque o HTML usa onclick="..." inline)
public/firebase-config.js  window.FIREBASE_CONFIG + window.ADMIN_EMAILS
public/favicon.svg
public/manifest.webmanifest  aplicativo instalável (PWA): nome, cores e ícones
public/sw.js               service worker: guarda só os arquivos do site (rede primeiro)
public/icon-*.png, apple-touch-icon.png   ícones do aplicativo
firestore.rules            permissões (a segurança de verdade fica aqui)
firebase.json / .firebaserc / firestore.indexes.json
tests/fluxo-mock.js        teste de ponta a ponta com Firebase falso em memória
README.md                  passo a passo de implantação para pessoa não técnica
```

**Testar:** `node tests/fluxo-mock.js`. Ele simula: admin cria conta, verifica o e-mail e os materiais padrão são cadastrados; criação de evento, stand e itens; funcionário se cadastra e é aprovado; avanço de etapas; pedido de refação autorizado; gastos; produção; exclusões em cascata. Rode sempre depois de mexer no `app.js`. Para ver as telas, dá para montar um HTML com o mock embutido e tirar print com Chrome headless.

## Aplicativo (PWA)

O painel é instalável no celular e no computador ("Instalar app" no cabeçalho quando o navegador oferece; no iPhone, Safari → Compartilhar → Adicionar à Tela de Início). O `sw.js` busca sempre a versão nova na rede e só usa a cópia guardada sem internet, então as atualizações continuam aparecendo na hora. Ele **não** guarda dados: tudo continua no Firestore (que já tem cache offline próprio). Se mudar a lista de arquivos do site, atualize `SHELL` e troque o nome `CACHE` no `sw.js`.

## Modelo de dados (Firestore, coleções planas)

- `users/{uid}`: `name, email, funcs[] (imp|las|adh|sep|con), ok (aprovado), admin, createdAt`
- `events`: `name, seller, pav, date, deadline (YYYY-MM-DD)`
- `stands`: `eventId, name`
- `items`: `eventId, standId, name` (= **observação**, opcional), `mat` (id do material), `size` (ex.: `6x2`, `10xPP`), `qty, steps[]` (funções na ordem), `s[]` (status por etapa: `pend|and|feito|rec`), `lastStep, link` (Drive, só `https://`), `extra, m2, sheets` (chapas, uso interno), `doneBy{ "<índice>": {uid,name,at} }`
- `refs`: refações **autorizadas**, com `eventId, standId, itemId, kind, fn` (etapa), `byUid, by` (nome, quem pediu), `resp, respName` (responsável: uid de quem causou, `-` = ninguém; refações antigas não têm o campo), `motive, note, item, mat, m2, sheets`
- `requests`: pedidos de refação/recusa aguardando o admin: `kind (refacao|recusa), e, s, i, idx, motive, to, note, by, byUid`
- `materials`: `name, kind (bob|tubo|m2|un), size` (cm da chapa, ex. `100x200`), `cost` (entra nos gastos?), `price` (R$ por m² ou por chapa), `order`

No cliente, `S.raw` guarda as coleções e `rebuild()` monta `S.ev` aninhado (evento → stands → itens, com `refs`). Toda a interface lê de `S`.

## Regras de negócio (decididas com a usuária)

- **Etapas:** o admin escolhe por quais etapas o item passa e em que ordem. Ao concluir uma etapa, o item segue sozinho para a próxima. Status: Pendente → Em andamento → Feito, ou Recusado. Na **Conferência** também existe Pendente → Feito direto (botão "Finalizar").
- **Permissões:** funcionário vê tudo, mas só altera a etapa da própria função e só quando o item está nela. Isso é garantido em `firestore.rules` (`stepUpdate`, `doneByOk`). Admin só vale com e-mail da lista **e** verificado.
- **Contas:** qualquer pessoa cria a conta escolhendo uma ou mais funções e fica aguardando a aprovação do admin.
- **Refação:** qualquer função pede, escolhendo o motivo (Risco, Erro na aplicação, Erro de máquina, Danificado, Troca de arte, Rasgo, Perdido) e a etapa para onde o item volta. O admin autoriza, podendo trocar a etapa, ou nega. A refação autorizada vira um `refs` e conta nos gastos e nas análises. Recusar é igual, mas o item fica `rec` até a decisão.
- **Material extra:** é um item normal com `extra: true` (selo EXTRA).
- **Gastos (só admin):**
  - Lona: m² ÷ 3,2 ÷ 50 = bobinas.
  - Adesivo, recorte e jateado: m² ÷ 50 = tubos.
  - Chapas: contadas por **unidade inteira**, e cada tipo de chapa é somado separado.
  - MDF, PVC e acrílicos 4 e 8 mm aparecem só como "consumo sem gasto".
  - Mostra previsto × real (refação + extra). A exportação é **só em PDF**, gerado por um escritor de PDF próprio dentro do `app.js` (`pdfDoc`/`buildPDF`, fonte Helvetica WinAnsi: evite caracteres fora do cp1252, como "→"). O PDF **não** leva a explicação das contas.
- **Logos × chapas:** em materiais contados por unidade, o item tem `qty` = **quantidade de logos** (é o que os funcionários veem) e `sheets` = chapas usadas (interno, só o admin vê "(interno)", e é o que entra nos gastos).
- **Nomes nos itens:** "Chapa de X" aparece como **"Logo de X"** (`logoName`) nos cartões, no cadastro de item e nos títulos de refação. Em Gastos e em Admin → Materiais continua "Chapa".
- **Medida PP:** a largura é fixa e a altura é proporcional (`10xPP`). Para lona e adesivo, a altura aproximada é obrigatória para calcular o m².
- **Exclusão (só admin):** evento, stand e item, sempre com confirmação. A exclusão é em cascata: leva stands, itens, refações e pedidos ligados (as refações apagadas saem dos gastos).
- **Responsável pela refação:** ao autorizar (ou quando o admin pede direto), o admin escolhe quem causou. Vem marcado quem concluiu a etapa para onde o item volta; dá para trocar ou marcar "Ninguém (máquina, arte, cliente)". As refações antigas aparecem em Admin → "Refações sem responsável" e só contam depois de marcadas.
- **Admin → análises (só admins veem):**
  - "Produtividade por funcionário": lista única por pessoa com etapas concluídas (detalhe por função), itens finalizados, refações causadas e taxa de refação (causadas ÷ etapas concluídas). Filtros de período (esta semana, semana passada, este mês, mês passado, tudo; semana de segunda a domingo, pela data do `doneBy.at` e do `refs.createdAt`) e de evento. Dados desde 02/12/2026.
  - "Refações por funcionário": quem pediu, motivos e etapas.
  - As duas têm filtro por evento.
- **Materiais padrão:** são cadastrados sozinhos no primeiro acesso de um admin (`DEFAULT_MATS`). O admin pode criar e editar materiais.

## Visual

Segue o **manual da marca** e o mesmo visual do outro site da empresa (Planejador de Instagram):
- Verde `#256136`, verde escuro `#1d4f2b`, verde claro `#e6f1e8`, texto `#1f2420`.
- Fonte **Rajdhani**, títulos em caixa alta.
- Status: cinza `#646e66` (pendente), amarelo `#c98e00` com **texto escuro** (em andamento), verde `#2a8040` (feito), vermelho `#c9372c` (recusado). Texto amarelo sobre branco usa `#946900` (`--ant`). Todas as cores escolhidas para ter contraste mínimo de 4,5:1 (WCAG AA).
- Cabeçalho verde com navegação em pílula (Eventos · Gastos · Admin, só para admins), título grande da tela com barra lateral e frase curta, cartões de números grandes, painéis com faixa de título (`.pnl` / `.pnl-t`), moldura verde (`.grad`) na escolha de função, rodapé.
- **Sempre modo claro.** As telas de acesso (login, aguardando aprovação, verificar e-mail) têm **fundo verde escuro liso**, logo pequena (28 px) e conteúdo centralizado.
- Pensado **primeiro para celular** (chão de fábrica). Os admins usam no computador.
- Janelas de cadastro **só fecham em Cancelar ou Salvar**, nunca clicando fora.
- Interface simples, sem informação desnecessária.

## Cuidados

- Todo valor vindo do banco que entra no HTML passa por `esc()`.
- O `onclick` inline exige que as funções sejam globais. Não transforme o `app.js` em módulo sem trocar os handlers.
- Ao mudar um campo que funcionários gravam em `items`, atualize `stepUpdate`/`doneByOk` em `firestore.rules`. Se não, a escrita é negada ("sem permissão").
- Commits pequenos, mensagem em português.
