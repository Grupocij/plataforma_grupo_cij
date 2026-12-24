# Portal Grupo CIJ — rodada de limpeza e usabilidade (24/12/2026)

Esta entrega corrige o que estava quebrado, remove o que era cópia morta e acrescenta uma camada única de interface. Nada de reescrita: as telas continuam as mesmas, com os mesmos dados do Firestore.

## 1. O que foi corrigido

| Arquivo | Correção |
|---|---|
| `dashboard_despesas.html` | 4 links para telas inexistentes (`painel_administrativo.html` e `dashboard-equip.html`). Em vez de editar as 75 KB desse HTML, os dois nomes passaram a existir como redirecionamento para `admin.html` e `diretoria-custos.html` — mesmo padrão já usado em `cadastros_pecas.html`. |
| `sw.js` | é o único service worker ativo; os cinco `assistencia-sw*.js` antigos não eram mais registrados por nenhuma página e saíram do repositório. |

## 2. Arquivos mortos removidos (16)

Cinco service workers antigos da Assistência, dois manifests fora de uso, seis arquivos da família `erp-cadastros-v4*` (só `v4-3.css` e `v4-3-2.js` são usados) e a cópia idêntica `estoque_novos.html` (o oficial é `estoque-novos.html`). Tudo continua recuperável pelo histórico do Git.

## 3. Camada única de interface (novo)

### `base.css`

- **Piso de leitura de 12px**: uma regra eleva os 892 casos de texto de 8 a 10px que existiam em 35 páginas. A regra é por atributo (`[class*="text-[10px]"]`), então vale também para telas novas.
- **Foco visível** para navegação por teclado.
- **Toasts** (`#cij-toast-stack`) e **modal de confirmação**.
- Estilo dos menus abertos por clique (`.nav-category.is-open`).
- Esqueleto de carregamento, `prefers-reduced-motion` e regras de impressão.

### `ui-core.js`

- `window.UI` com `toast()`, `confirm()`, `esc()`, `money()`, `date()`, `dateTime()`, `skeleton()` — as funções que antes eram copiadas em cada página.
- `window.alert()` passa a aparecer como toast (303 chamadas nativas no portal). `confirm()` **não** foi trocado de propósito: é usado dentro de `if()`, e um modal assíncrono devolveria *truthy* e excluiria por engano. Para casos novos existe `window.UI.confirm()` / `window.confirmUI()`.
- **Menus do topo abrem por clique e por teclado** (Enter, seta para baixo, Esc, clique fora). Antes só abriam por `hover`, o que falha em tablet.
- **Menu mobile passa a ser gerado a partir do menu do topo.** Antes o `core.js` mantinha um segundo cadastro (`globalModulesMap`): todo módulo novo precisava ser lembrado em dois lugares. Agora existe uma só lista, e o menu mobile aparece agrupado por categoria.
- Item atual do menu marcado com `aria-current`.
- Injeta o `base.css` uma vez por página.

### Onde isso foi pendurado

`push-client.js` ganhou uma linha (`import './ui-core.js?v=20261224'`). Todas as páginas já carregam `push-client.js` pelo `core.js`; por isso nenhum dos 48 arquivos HTML precisou ser aberto — e o `core.js` de 67 KB também ficou intocado.

## 4. Regras do Firestore

`firestore.rules` reúne:

- as regras do módulo de Despesas (conteúdo de `firestore-despesas.rules`, sem alteração);
- regra geral exigindo **login** para ler e gravar em `artifacts/plataforma-cij/public/data/...`, exceto nas coleções `despesas_*`;
- nega tudo o que não estiver previsto.

**Pendente de publicação**: o arquivo está no repositório, mas publicar exige o Firebase Console (Firestore → Regras → colar e publicar) ou `firebase deploy --only firestore:rules`. Revise antes a lista de e-mails master do bloco de despesas.

## 5. O que ficou de fora de propósito

- Telas fora de rota (`gestao_os.html`, `gestao_hoteis.html`, `serviceflow_app.html`, `sandbox_beta.html`, `suporte1-mobile.html`, `parque-maquinas-v2-integrado.html`, `central-cadastros-v2-base-oficial.html`): não apaguei porque podem ser acessadas por link direto; a decisão de quais viram abas e quais vão para o lixo é do negócio.
- Consolidar Comissões (4 telas) e Estoque (4 telas) em telas com abas: próxima frente, agora bem mais barata com a base visual comum.
- As 61 chamadas de `confirm()` nativo: migrar uma a uma, pelas telas mais usadas.

## 6. Como conferir em 2 minutos

1. Abra o portal (ou `index.html` local).
2. Passe o mouse em "Serviços" e depois clique: o menu abre e fecha por clique; Tab + Enter abre, Esc fecha.
3. Abra no celular: o menu lateral aparece agrupado por categoria.
4. Abra uma tabela de estoque: o texto agora tem 12px no mínimo.
5. Abra `dashboard_despesas.html` e clique em "Painel Diretoria" e "Dashboard Gerencial": os dois abrem telas existentes.
