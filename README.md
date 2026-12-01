# USET · Painel de Produção

Painel da comunicação visual da Uset: eventos → stands → itens, com etapas por função (impressão, laser, adesivação, separação e conferência), pedidos de refação, material extra e controle de gastos com exportação em PDF.

- **Site:** HTML + JavaScript puro (sem instalação, sem build).
- **Login e banco de dados:** Firebase Authentication (e-mail e senha) + Cloud Firestore, com atualização em tempo real.
- **Hospedagem:** Firebase Hosting (plano gratuito Spark é suficiente).

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `public/index.html` | Página e visual (cores, fontes, layout) |
| `public/app.js` | Todo o funcionamento do painel |
| `public/firebase-config.js` | **Você edita:** dados do projeto Firebase e e-mails dos admins |
| `public/favicon.svg` | Ícone da aba |
| `firestore.rules` | **Você edita:** e-mails dos admins. Regras de quem pode ver e alterar o quê |
| `firebase.json`, `.firebaserc`, `firestore.indexes.json` | Configuração do Firebase |
| `.github/workflows/firebase-deploy.yml` | Publicação automática pelo GitHub (opcional) |

---

## Passo a passo (primeira vez)

### 1. Criar o projeto no Firebase
1. Acesse <https://console.firebase.google.com> e clique em **Adicionar projeto** (ex.: `uset-producao`). O Google Analytics pode ficar desligado.
2. Menu **Criação → Authentication → Vamos começar → E-mail/senha → Ativar → Salvar**.
3. Menu **Criação → Firestore Database → Criar banco de dados** → escolha o local `southamerica-east1 (São Paulo)` → **modo de produção**.
4. Em **⚙ Configurações do projeto → Seus apps**, clique no ícone **</>** (Web), dê um nome e registre. Copie o bloco `firebaseConfig` que aparece.

### 2. Editar os 3 pontos de configuração
1. **`public/firebase-config.js`**: cole os valores do `firebaseConfig` e troque os e-mails de `ADMIN_EMAILS` pelos seus e do seu chefe.
2. **`firestore.rules`**: troque os mesmos e-mails na função `adminEmails()`, em letras minúsculas.
3. **`.firebaserc`**: troque `SEU-PROJETO` pelo ID do projeto (aparece em Configurações do projeto).

### 3. Publicar as regras de segurança
No Firebase Console: **Firestore Database → Regras** → apague o conteúdo, cole todo o `firestore.rules` → **Publicar**.
(Ou pelo terminal, no passo 5: `firebase deploy --only firestore:rules`.)

### 4. Subir para o GitHub
1. Crie um repositório em <https://github.com/new> (ex.: `uset-producao`; pode ser privado).
2. Clique em **uploading an existing file** e arraste **todo o conteúdo** desta pasta (inclusive as pastas `public` e `.github`) → **Commit changes**.
   > Se a pasta `.github` não aparecer no seu computador, ative “mostrar arquivos ocultos”. Ela só é necessária para a Opção B abaixo.

### 5. Publicar o site no Firebase Hosting

**Opção A — pelo computador (mais simples):**
1. Instale o Node.js (<https://nodejs.org>, versão LTS).
2. Abra o terminal na pasta do projeto e rode:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase deploy
   ```
3. No final aparece o endereço do site, algo como `https://uset-producao.web.app`.

**Opção B — automático pelo GitHub (a cada alteração no repositório):**
1. No terminal, na pasta do projeto: `firebase init hosting:github` → informe o repositório (`seu-usuario/uset-producao`). Ele cria sozinho o segredo de acesso no GitHub.
2. Quando perguntar se quer criar/sobrescrever o arquivo do workflow, você pode manter o que já está aqui, mas renomeie o segredo no arquivo `firebase-deploy.yml` para o nome que o comando mostrar (ex.: `FIREBASE_SERVICE_ACCOUNT_USET_PRODUCAO`).
3. A partir daí, cada envio para a branch `main` publica o site sozinho (aba **Actions** do GitHub mostra o andamento).
   > A Opção B publica só o site. Se mudar as regras, publique de novo pelo passo 3.

### 6. Primeiro acesso
1. **Administradores primeiro:** você e seu chefe abrem o site, clicam em **Criar conta** com os e-mails da lista e uma senha.
2. Chega um e-mail de verificação (veja o spam). Clique no link e depois em **Já verifiquei** no site.
3. No primeiro acesso de um admin, os materiais padrão (Lona, Adesivo, Chapas, MDF…) são cadastrados automaticamente.
4. Os funcionários criam a conta escolhendo a função. Elas aparecem em **Admin → Contas para aprovar**; depois de aprovadas, o painel abre na hora para eles.

---

## Como funciona a segurança
- Só os e-mails da lista **e verificados** viram administradores. Por isso os admins devem criar as contas antes de divulgar o link.
- Funcionário não aprovado não vê nada do banco.
- Funcionário aprovado vê tudo, mas **só altera o status da etapa da função dele**, e só quando o item está naquela etapa (regra no servidor, não dá para burlar pelo navegador).
- Pedidos de refação/recusa só são aplicados quando o admin autoriza; cada refação autorizada fica registrada no evento e entra na conta de gastos.

## Estrutura do banco (Firestore)
| Coleção | Conteúdo |
|---|---|
| `users` | nome, e-mail, funções, aprovado (ok) |
| `events` | nome, vendedor, pavilhão, data do evento, prazo de entrega |
| `stands` | nome, `eventId` |
| `items` | material, observação, medida, quantidade, etapas e status, link do Drive, extra, m², chapas, `eventId`, `standId` |
| `refs` | refações autorizadas (motivo, item, material, m², chapas, `eventId`) |
| `requests` | pedidos de refação/recusa aguardando o admin |
| `materials` | materiais, tipo de contagem (bobina, tubo, m², unidade), tamanho da chapa, se conta gasto e valor |

## Atualizar o site depois
Edite os arquivos (ou peça as alterações ao Claude), envie para o GitHub e rode `firebase deploy` (Opção A) ou apenas faça o envio (Opção B).
