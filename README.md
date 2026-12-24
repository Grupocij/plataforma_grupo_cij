# Portal CIJ 2.0

Reescrita do portal a partir do zero: **um único app**, leve, com menu lateral, busca rápida e layout moderno.
Substitui as 49 páginas soltas (cada uma com Tailwind por CDN e seu próprio `core.js`) por **8 arquivos**.

```
v2/
├─ index.html               estrutura do app (shell)
├─ v2.css                   base visual única — tokens, tema claro/escuro
├─ config.js                configuração pública do Firebase (1 lugar)
├─ core.js                  sessão, Firebase sob demanda, utilidades de UI
├─ data.js                  catálogo das coleções + dados de demonstração
├─ views.js                 telas geradas a partir do catálogo
├─ app.js                   rotas, navegação, login, busca rápida (Ctrl K)
├─ sw.js                    service worker único (offline)
└─ manifest.webmanifest     app instalável
```

## O que mudou em relação ao portal antigo

| Antes | Agora |
|---|---|
| 49 páginas HTML + 24 JS + 9 CSS (4,6 MB) | 1 shell + 4 módulos JS + 1 CSS (~85 KB no total) |
| Tailwind CDN em 48 páginas | nenhum CDN — CSS próprio com tokens |
| 33 itens de menu em 6 categorias que abrem no hover | 19 itens em 5 grupos, menu lateral fixo, drawer no celular |
| 5 service workers e 4 manifests | 1 service worker, 1 manifest |
| Texto 8–10 px em 892 lugares | piso de leitura 12 px |
| `alert()` nativo (303) | toasts e modais próprios |
| Listas duplicadas (4 de comissões, 4 de OS/estoque) | 1 tela por assunto, com abas |
| Menu declarado 2× no `core.js` | menu é uma única lista (`NAV` em `app.js`) |

## As 21 coleções do Firebase viraram 19 itens de menu

Nenhuma coleção mudou de lugar: o portal lê e grava exatamente em
`artifacts/plataforma-cij/public/data/<coleção>`.

| Menu | Coleção |
|---|---|
| Assistência técnica | `os_ordens` (aba) + `suportes_osr` (aba legado) |
| Parque de máquinas | `parque_maquinas` |
| Certificações | `certificacoes` |
| Estoque de peças | `cadastros_pecas` |
| Máquinas novas | `estoque_novos` |
| Estoque geral | `estoque_equipamentos` |
| Requisições | `requisicoes_material` |
| Clientes | `cadastros_clientes` |
| Equipamentos | `cadastros_equipamentos` |
| Consumíveis | `cadastros_consumiveis` |
| Tabelas de preço | `tabelas_precos` |
| Despesas | `despesas_relatorio_novo` |
| Comissões (3 abas) | `comissoes_azul`, `comissoes_consumiveis`, `comissoes_representantes` |
| Custos & margens | `diretoria_custos_produtos` |
| Veículos | `veiculos_uso` |
| Vendas e saídas | `vendas_registradas` |
| Usuários e acessos | `usuarios_permissoes` |
| Notificações (sino) | `notificacoes_app` |

## Como ligar no Firebase

O portal tem dois modos:

- **Demonstração** — abre sem nenhuma configuração, com dados de exemplo salvos no próprio navegador.
- **Firebase** — usa os dados reais e o login por e-mail/senha do projeto.

Para ligar, há duas formas:

1. **Pela tela** — abra o portal, clique em *Configurar conexão com o Firebase* e cole o objeto
   `firebaseConfig` copiado do console (Configurações do projeto → Seus apps → SDK do Firebase).
   O portal extrai os campos e guarda neste navegador.
2. **Pelo arquivo** — preencha `apiKey` em `config.js` (os outros campos do projeto já estão lá) e recarregue.

> O `apiKey` do Firebase é público por natureza (ele identifica o projeto, não autoriza nada sozinho);
> a proteção real vem das **Regras do Firestore**. O arquivo `firestore.rules` do repositório já exige
> login para leitura/gravação nessa base — publique-o no console antes de tornar o `v2/` público.

## O que mudou por dentro

- **Uma fonte de verdade por tela.** `data.js` declara cada coleção uma vez (rótulos, colunas, filtros,
  campos do formulário). Tabela, busca, filtro, paginação, detalhe, formulário e exportação CSV são
  gerados a partir dessa declaração — adicionar um campo é acrescentar uma linha.
- **Nomes de campo tolerantes.** Cada coluna aceita uma lista de chaves possíveis
  (`clienteNome`, `cliente`…), então funciona com os dados que já existem, sem migração.
- **Firebase sob demanda.** Os módulos do Firebase só são baixados quando há conexão configurada e
  o usuário entra; no modo demonstração, nada é baixado.
- **Sessão e permissões.** Login por e-mail/senha, "lembrar neste dispositivo", recuperação de senha e
  logout. As regras do Firestore continuam sendo a autoridade.
- **Acessibilidade.** Navegação por teclado, foco visível, `aria-current`, contraste AA e
  `prefers-reduced-motion`.
- **Impressão.** `Ctrl+P` imprime só o conteúdo.

## Testes

`test/smoke.mjs` (jsdom + esbuild) percorre todas as rotas, busca, filtro, detalhe, criação, edição,
exclusão, busca rápida e tema, falhando se aparecer qualquer exceção. Rode com:

```bash
cd v2
npm i jsdom esbuild
npx esbuild app.js --bundle --format=iife --outfile=test/bundle.js
node test/smoke.mjs
```

## Publicação

O `v2/` foi feito para o GitHub Pages já usado pelo repositório: publique a branch e o portal fica em
`https://grupocij.github.io/plataforma_grupo_cij/v2/`. O portal antigo continua intacto na raiz.
Quando o novo estiver validado, basta apontar a raiz para ele (ou mover o conteúdo para a raiz).

