# Publicar o Portal no Firebase

O projeto do Firebase deste portal é **`plataforma-cij`** (configurado em `core.js`).
Os arquivos abaixo já estão prontos no repositório:

| Arquivo | Para quê |
|---|---|
| `firebase.json` | diz ao Firebase onde estão as regras (`firestore.rules`) e que a hospedagem é a própria pasta do repositório |
| `.firebaserc` | fixa o projeto `plataforma-cij` como padrão |
| `firestore.rules` | regras do Firestore: despesas como estavam + login obrigatório no resto |
| `.github/workflows/firebase-rules.yml` | publica as regras sozinho quando `firestore.rules` mudar na `main` |

## 1. Publicar as regras do Firestore (5 minutos)

Pelo Console (mais simples, sem instalar nada):

1. Abra https://console.firebase.google.com/project/plataforma-cij/firestore/rules
2. Apague o conteúdo da caixa, cole o `firestore.rules` do repositório e clique em **Publicar**.
3. Antes de publicar, confira a lista de e-mails master dentro de `dv2Master()`.

Pela linha de comando:

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only firestore:rules
```

## 2. Publicar o site no Firebase Hosting (opcional)

Se o portal ainda não é servido pelo Hosting e você quiser usar o mesmo projeto:

```bash
firebase deploy --only hosting
```

O `firebase.json` já aponta `public` para a raiz do repositório e ignora os arquivos
que não devem ir para o ar (`*.md`, `*.zip`, `firebase.json`, `.github`).

## 3. Automatizar a publicação das regras pelo GitHub

O workflow `.github/workflows/firebase-rules.yml` já está pronto. Só falta a credencial:

1. `npm install -g firebase-tools && firebase login:ci` — copie o token que aparece.
2. GitHub → repositório → **Settings → Secrets and variables → Actions → New repository secret**.
3. Nome: `FIREBASE_TOKEN` · Valor: o token copiado.
4. A partir daí, todo push na `main` que mude `firestore.rules` publica as regras.

Sem o segredo o workflow falha; nesse caso use o passo 1.

## 4. O que as regras fazem

- Exigem **login** (`request.auth != null`) para ler e gravar em
  `artifacts/plataforma-cij/public/data/...`, exceto nas coleções `despesas_*`,
  que continuam com as regras próprias (mais restritas), sem nenhuma alteração.
- Negam tudo o que não estiver previsto.

Isso fecha o ponto em que um módulo escondido no menu (ou o gesto de 7 cliques
que revela a Diretoria) era a única barreira: quem tem o link direto passava.

## 5. Depois de publicar, teste

1. Abra o portal deslogado e tente abrir `admin.html`: deve cair na tela de login
   e, mesmo com o link direto, não deve listar dados.
2. Entre com um usuário comum: os módulos que ele já via continuam abrindo.
3. Abra "Controle Despesas": deve continuar igual ao que era.
