/* Portal CIJ 2.0 — catálogo de dados.
   Um único lugar declara cada coleção: rótulos, colunas, filtros e formulário.
   As tabelas, filtros, exportações, detalhes e formulários são gerados a partir daqui. */

import { session, uid, norm } from "./core.js";

export const APP = { name: "Portal CIJ", version: "2.0", build: "2026.12" };

const BASE = (window.CIJ_CONFIG && window.CIJ_CONFIG.dataBase) || ["artifacts", "plataforma-cij", "public", "data"];

/* ---------------------------------- schema ---------------------------------- */
/* cols: k = chaves possíveis (na ordem de preferência) · kind: text|money|num|date|badge|mono
   form: k = campo · type: text|number|money|date|select|textarea|email */

export const ENT = {
  os: {
    col: "os_ordens", icon: "wrench", one: "ordem de serviço", many: "Ordens de serviço",
    desc: "Abertura, acompanhamento e histórico das ordens de serviço.",
    cols: [
      { k: ["numero", "numeroOS", "os"], l: "Nº", w: "strong" },
      { k: ["clienteNome", "cliente", "cliente_nome"], l: "Cliente" },
      { k: ["equipamento", "modelo", "equipamentoModelo"], l: "Equipamento" },
      { k: ["numeroSerie", "serie"], l: "Série", mono: true },
      { k: ["etapa", "status", "stage"], l: "Etapa", kind: "badge" },
      { k: ["valor", "valorTotal", "total"], l: "Valor", kind: "money", num: true },
      { k: ["criadoEmISO", "criadoEm", "createdAt", "dataAbertura"], l: "Aberta em", kind: "date" },
    ],
    form: [
      { k: "numero", l: "Número" }, { k: "clienteNome", l: "Cliente", req: true },
      { k: "equipamento", l: "Equipamento" }, { k: "numeroSerie", l: "Número de série" },
      { k: "etapa", l: "Etapa", type: "select", opts: ["ENTRADA", "TRIAGEM", "ORÇAMENTOS", "AGENDAMENTO", "FINALIZADOS"] },
      { k: "valor", l: "Valor (R$)", type: "money" },
      { k: "descricao", l: "Descrição do problema", type: "textarea", full: true },
      { k: "criadoEmISO", l: "Abertura", type: "date" },
    ],
    filters: [{ k: ["etapa", "status", "stage"], l: "Etapa" }],
    search: ["numero", "numeroOS", "clienteNome", "cliente", "equipamento", "modelo", "numeroSerie", "descricao"],
  },
  osr: {
    col: "suportes_osr", icon: "wrench", one: "OSR", many: "OSR · suporte (legado)",
    desc: "Registros antigos de suporte, apenas para consulta.",
    cols: [
      { k: ["numero", "numeroOSR", "id"], l: "Nº", w: "strong" },
      { k: ["clienteNome", "cliente"], l: "Cliente" },
      { k: ["equipamento", "modelo"], l: "Equipamento" },
      { k: ["assunto", "descricao", "problema"], l: "Assunto" },
      { k: ["status", "etapa"], l: "Status", kind: "badge" },
      { k: ["data", "criadoEm", "dataAbertura"], l: "Data", kind: "date" },
    ],
    form: [
      { k: "numero", l: "Número" }, { k: "clienteNome", l: "Cliente" }, { k: "equipamento", l: "Equipamento" },
      { k: "assunto", l: "Assunto" }, { k: "status", l: "Status" }, { k: "data", l: "Data", type: "date" },
      { k: "descricao", l: "Descrição", type: "textarea", full: true },
    ],
    filters: [{ k: ["status", "etapa"], l: "Status" }],
    search: ["numero", "clienteNome", "cliente", "equipamento", "assunto", "descricao"],
  },
  parque: {
    col: "parque_maquinas", icon: "cube", one: "máquina", many: "Parque de máquinas",
    desc: "Equipamentos em campo: série, cliente, garantia e histórico.",
    cols: [
      { k: ["numeroSerie", "serie", "numero"], l: "Série", w: "strong mono" },
      { k: ["modelo", "equipamento", "descricao"], l: "Equipamento" },
      { k: ["clienteNome", "cliente"], l: "Cliente" },
      { k: ["status", "situacao"], l: "Situação", kind: "badge" },
      { k: ["garantiaAte", "garantia", "dataGarantia"], l: "Garantia até", kind: "date" },
      { k: ["local", "cidade", "filial"], l: "Local" },
    ],
    form: [
      { k: "numeroSerie", l: "Número de série", req: true }, { k: "modelo", l: "Modelo / equipamento" },
      { k: "clienteNome", l: "Cliente" }, { k: "status", l: "Situação", type: "select", opts: ["ATIVO", "EM MANUTENÇÃO", "INATIVO"] },
      { k: "garantiaAte", l: "Garantia até", type: "date" }, { k: "local", l: "Local" },
      { k: "observacoes", l: "Observações", type: "textarea", full: true },
    ],
    filters: [{ k: ["status", "situacao"], l: "Situação" }],
    search: ["numeroSerie", "serie", "modelo", "equipamento", "clienteNome", "cliente", "local"],
  },
  cert: {
    col: "certificacoes", icon: "shield", one: "certificação", many: "Certificações",
    desc: "Revisões, calibrações e certificados emitidos.",
    cols: [
      { k: ["numero", "certificado", "codigo"], l: "Certificado", w: "strong" },
      { k: ["clienteNome", "cliente"], l: "Cliente" },
      { k: ["equipamento", "modelo"], l: "Equipamento" },
      { k: ["status", "situacao"], l: "Status", kind: "badge" },
      { k: ["dataCertificacao", "data", "criadoEm"], l: "Data", kind: "date" },
      { k: ["validade", "validadeAte", "proximaRevisao"], l: "Validade", kind: "date" },
    ],
    form: [
      { k: "numero", l: "Nº do certificado" }, { k: "clienteNome", l: "Cliente" }, { k: "equipamento", l: "Equipamento" },
      { k: "status", l: "Status", type: "select", opts: ["PENDENTE", "EM REVISÃO", "APROVADO", "ENVIADO", "LIBERADO"] },
      { k: "dataCertificacao", l: "Data", type: "date" }, { k: "validade", l: "Validade", type: "date" },
    ],
    filters: [{ k: ["status", "situacao"], l: "Status" }],
    search: ["numero", "certificado", "clienteNome", "cliente", "equipamento", "modelo"],
  },
  pecas: {
    col: "cadastros_pecas", icon: "cube", one: "peça", many: "Estoque de peças",
    desc: "Catálogo de peças, endereçamento e saldo.",
    cols: [
      { k: ["codigo", "sku", "partNumber"], l: "Código", w: "strong mono" },
      { k: ["descricao", "nome", "peca"], l: "Descrição" },
      { k: ["fabricante", "marca"], l: "Fabricante" },
      { k: ["endereco", "localizacao", "local"], l: "Endereço", mono: true },
      { k: ["quantidade", "saldo", "estoque", "qtd"], l: "Saldo", kind: "num", num: true },
      { k: ["minimo", "estoqueMinimo", "min"], l: "Mín.", kind: "num", num: true },
      { k: ["preco", "valor", "precoVenda"], l: "Preço", kind: "money", num: true },
    ],
    form: [
      { k: "codigo", l: "Código", req: true }, { k: "descricao", l: "Descrição", req: true },
      { k: "fabricante", l: "Fabricante" }, { k: "endereco", l: "Endereço" },
      { k: "quantidade", l: "Saldo", type: "number" }, { k: "minimo", l: "Estoque mínimo", type: "number" },
      { k: "preco", l: "Preço (R$)", type: "money" },
    ],
    filters: [{ k: ["fabricante", "marca"], l: "Fabricante" }],
    search: ["codigo", "descricao", "nome", "fabricante", "endereco", "sku"],
    stock: { qty: ["quantidade", "saldo", "estoque", "qtd"], min: ["minimo", "estoqueMinimo", "min"] },
  },
  novos: {
    col: "estoque_novos", icon: "box", one: "item novo", many: "Estoque de novos",
    desc: "Máquinas novas para faturamento e saída.",
    cols: [
      { k: ["codigo", "numeroSerie", "id"], l: "Código", w: "strong mono" },
      { k: ["modelo", "descricao", "equipamento"], l: "Modelo" },
      { k: ["fabricante", "marca"], l: "Fabricante" },
      { k: ["status", "situacao"], l: "Status", kind: "badge" },
      { k: ["quantidade", "saldo", "qtd"], l: "Qtd", kind: "num", num: true },
      { k: ["valor", "preco", "valorVenda"], l: "Valor", kind: "money", num: true },
      { k: ["entrada", "dataEntrada", "criadoEm"], l: "Entrada", kind: "date" },
    ],
    form: [
      { k: "codigo", l: "Código" }, { k: "modelo", l: "Modelo", req: true }, { k: "fabricante", l: "Fabricante" },
      { k: "status", l: "Status", type: "select", opts: ["DISPONÍVEL", "RESERVADO", "FATURADO", "EM TRÂNSITO"] },
      { k: "quantidade", l: "Quantidade", type: "number" }, { k: "valor", l: "Valor (R$)", type: "money" },
      { k: "entrada", l: "Entrada", type: "date" },
    ],
    filters: [{ k: ["status", "situacao"], l: "Status" }, { k: ["fabricante", "marca"], l: "Fabricante" }],
    search: ["codigo", "modelo", "descricao", "fabricante", "numeroSerie"],
  },
  geral: {
    col: "estoque_equipamentos", icon: "box", one: "equipamento", many: "Estoque geral",
    desc: "Equipamentos usados e de demonstração.",
    cols: [
      { k: ["numeroSerie", "serie", "codigo"], l: "Série", w: "strong mono" },
      { k: ["modelo", "descricao", "equipamento"], l: "Modelo" },
      { k: ["fabricante", "marca"], l: "Fabricante" },
      { k: ["status", "situacao", "estado"], l: "Status", kind: "badge" },
      { k: ["valor", "preco"], l: "Valor", kind: "money", num: true },
      { k: ["dataEntrada", "entrada", "criadoEm"], l: "Entrada", kind: "date" },
    ],
    form: [
      { k: "numeroSerie", l: "Número de série" }, { k: "modelo", l: "Modelo" }, { k: "fabricante", l: "Fabricante" },
      { k: "status", l: "Status", type: "select", opts: ["DISPONÍVEL", "DEMONSTRAÇÃO", "USADO", "BAIXADO"] },
      { k: "valor", l: "Valor (R$)", type: "money" }, { k: "dataEntrada", l: "Entrada", type: "date" },
      { k: "observacoes", l: "Observações", type: "textarea", full: true },
    ],
    filters: [{ k: ["status", "situacao", "estado"], l: "Status" }],
    search: ["numeroSerie", "serie", "modelo", "descricao", "fabricante"],
  },
  requisicoes: {
    col: "requisicoes_material", icon: "doc", one: "requisição", many: "Requisições de material",
    desc: "Pedidos de material, aprovação e baixa.",
    cols: [
      { k: ["numero", "id"], l: "Nº", w: "strong" },
      { k: ["solicitante", "tecnico", "usuario", "nome"], l: "Solicitante" },
      { k: ["material", "descricao", "item"], l: "Material" },
      { k: ["quantidade", "qtd"], l: "Qtd", kind: "num", num: true },
      { k: ["status", "situacao"], l: "Status", kind: "badge" },
      { k: ["data", "criadoEm", "criadoEmISO"], l: "Data", kind: "date" },
    ],
    form: [
      { k: "numero", l: "Número" }, { k: "solicitante", l: "Solicitante" }, { k: "material", l: "Material", req: true },
      { k: "quantidade", l: "Quantidade", type: "number" },
      { k: "status", l: "Status", type: "select", opts: ["PENDENTE", "APROVADA", "BAIXADA", "RECUSADA"] },
      { k: "data", l: "Data", type: "date" }, { k: "observacoes", l: "Observações", type: "textarea", full: true },
    ],
    filters: [{ k: ["status", "situacao"], l: "Status" }],
    search: ["numero", "solicitante", "tecnico", "material", "descricao"],
  },
  clientes: {
    col: "cadastros_clientes", icon: "users", one: "cliente", many: "Clientes",
    desc: "Cadastro único de clientes, contatos e endereços.",
    cols: [
      { k: ["nomeFantasia", "nome", "razaoSocial"], l: "Cliente", w: "strong" },
      { k: ["razaoSocial", "nomeFantasia"], l: "Razão social" },
      { k: ["cpfCnpj", "cnpj", "documento"], l: "CNPJ / CPF", mono: true },
      { k: ["cidade", "municipio"], l: "Cidade" },
      { k: ["uf", "estado"], l: "UF" },
      { k: ["telefone", "celular", "contato"], l: "Telefone" },
      { k: ["email", "emailContato"], l: "E-mail" },
    ],
    form: [
      { k: "nomeFantasia", l: "Nome fantasia", req: true }, { k: "razaoSocial", l: "Razão social" },
      { k: "cpfCnpj", l: "CNPJ / CPF" }, { k: "telefone", l: "Telefone" },
      { k: "email", l: "E-mail" }, { k: "contato", l: "Pessoa de contato" },
      { k: "cidade", l: "Cidade" }, { k: "uf", l: "UF" },
      { k: "endereco", l: "Endereço", full: true },
      { k: "observacoes", l: "Observações", type: "textarea", full: true },
    ],
    filters: [{ k: ["uf", "estado"], l: "UF" }],
    search: ["nomeFantasia", "nome", "razaoSocial", "cpfCnpj", "cnpj", "cidade", "email", "telefone"],
  },
  equipamentos: {
    col: "cadastros_equipamentos", icon: "cube", one: "modelo", many: "Modelos de equipamento",
    desc: "Catálogo de modelos e fabricantes.",
    cols: [
      { k: ["modelo", "nome", "descricao"], l: "Modelo", w: "strong" },
      { k: ["fabricante", "marca"], l: "Fabricante" },
      { k: ["tipo", "categoria", "familia"], l: "Categoria" },
      { k: ["rastreavel", "rastreabilidade"], l: "Rastreável", kind: "badge" },
      { k: ["observacoes"], l: "Observações" },
    ],
    form: [
      { k: "modelo", l: "Modelo", req: true }, { k: "fabricante", l: "Fabricante" },
      { k: "tipo", l: "Categoria" }, { k: "observacoes", l: "Observações", type: "textarea", full: true },
    ],
    filters: [{ k: ["fabricante", "marca"], l: "Fabricante" }],
    search: ["modelo", "nome", "fabricante", "tipo", "categoria"],
  },
  consumiveis: {
    col: "cadastros_consumiveis", icon: "tag", one: "consumível", many: "Consumíveis",
    desc: "Itens de consumo: códigos, preço e comissão.",
    cols: [
      { k: ["codigo", "sku", "id"], l: "Código", w: "strong mono" },
      { k: ["descricao", "nome", "produto"], l: "Descrição" },
      { k: ["fabricante", "marca"], l: "Fabricante" },
      { k: ["valor", "preco"], l: "Preço", kind: "money", num: true },
      { k: ["comissao", "percentualComissao", "comissaoPct"], l: "Comissão", kind: "text", num: true },
    ],
    form: [
      { k: "codigo", l: "Código" }, { k: "descricao", l: "Descrição", req: true }, { k: "fabricante", l: "Fabricante" },
      { k: "valor", l: "Preço (R$)", type: "money" }, { k: "comissao", l: "Comissão (%)", type: "number" },
    ],
    filters: [{ k: ["fabricante", "marca"], l: "Fabricante" }],
    search: ["codigo", "descricao", "nome", "fabricante"],
  },
  precos: {
    col: "tabelas_precos", icon: "receipt", one: "tabela de preço", many: "Tabelas de preço",
    desc: "Listas de preços oficiais por modelo e vigência.",
    cols: [
      { k: ["nome", "titulo", "codigo", "id"], l: "Tabela", w: "strong" },
      { k: ["descricao", "observacoes"], l: "Descrição" },
      { k: ["vigencia", "dataVigencia", "data"], l: "Vigência", kind: "date" },
      { k: ["status", "situacao"], l: "Status", kind: "badge" },
    ],
    form: [
      { k: "nome", l: "Nome", req: true }, { k: "descricao", l: "Descrição" },
      { k: "vigencia", l: "Vigência", type: "date" },
      { k: "status", l: "Status", type: "select", opts: ["ATIVA", "EM REVISÃO", "ARQUIVADA"] },
    ],
    search: ["nome", "titulo", "descricao"],
  },
  despesas: {
    col: "despesas_relatorio_novo", icon: "receipt", one: "despesa", many: "Despesas",
    desc: "Lançamentos por relatório, categoria e cartão.",
    cols: [
      { k: ["data", "dataDespesa", "dataISO"], l: "Data", kind: "date" },
      { k: ["descricao", "estabelecimento", "fornecedor"], l: "Descrição", w: "strong" },
      { k: ["categoria", "tipo"], l: "Categoria", kind: "badge" },
      { k: ["cartao", "cartaoNome", "formaPagamento"], l: "Cartão" },
      { k: ["relatorio", "numeroRelatorio", "relatorioNumero"], l: "Relatório", mono: true },
      { k: ["valorCentavos"], l: "Valor", kind: "cents", num: true },
      { k: ["valor", "total"], l: "Valor", kind: "money", num: true },
    ],
    form: [
      { k: "data", l: "Data", type: "date" }, { k: "descricao", l: "Descrição", req: true },
      { k: "categoria", l: "Categoria", type: "select", opts: ["Combustível", "Pedágio", "Alimentação/Bebida", "Peças/Ferramentas", "Hotel", "Outros"] },
      { k: "cartao", l: "Cartão" }, { k: "relatorio", l: "Relatório" },
      { k: "valor", l: "Valor (R$)", type: "money" }, { k: "observacoes", l: "Observações", type: "textarea", full: true },
    ],
    filters: [{ k: ["categoria", "tipo"], l: "Categoria" }, { k: ["cartao", "cartaoNome", "formaPagamento"], l: "Cartão" }],
    search: ["descricao", "estabelecimento", "fornecedor", "categoria", "cartao", "relatorio"],
  },
  comAzul: {
    col: "comissoes_azul", icon: "chart", one: "lançamento", many: "Comissões Azul",
    desc: "Apuração da linha Azul por vendedor e período.",
    cols: [
      { k: ["vendedor", "nome", "consultor"], l: "Vendedor", w: "strong" },
      { k: ["periodo", "mes", "competencia"], l: "Período" },
      { k: ["vendas", "totalVendas", "valorVenda"], l: "Vendas", kind: "money", num: true },
      { k: ["comissao", "valorComissao", "totalComissao"], l: "Comissão", kind: "money", num: true },
      { k: ["status", "situacao"], l: "Status", kind: "badge" },
    ],
    form: [
      { k: "vendedor", l: "Vendedor", req: true }, { k: "periodo", l: "Período" },
      { k: "vendas", l: "Vendas (R$)", type: "money" }, { k: "comissao", l: "Comissão (R$)", type: "money" },
      { k: "status", l: "Status", type: "select", opts: ["A APURAR", "APURADA", "PAGA"] },
    ],
    filters: [{ k: ["status", "situacao"], l: "Status" }, { k: ["periodo", "mes", "competencia"], l: "Período" }],
    search: ["vendedor", "nome", "consultor", "periodo", "mes"],
    sum: ["vendas", "comissao"],
  },
  comCons: {
    col: "comissoes_consumiveis", icon: "chart", one: "lançamento", many: "Comissões · consumíveis",
    desc: "Comissões de consumíveis por vendedor.",
    cols: [
      { k: ["vendedor", "nome", "consultor"], l: "Vendedor", w: "strong" },
      { k: ["periodo", "mes", "competencia"], l: "Período" },
      { k: ["consumiveis", "totalConsumiveis", "vendas"], l: "Consumíveis", kind: "money", num: true },
      { k: ["comissao", "valorComissao", "totalComissao"], l: "Comissão", kind: "money", num: true },
      { k: ["status", "situacao"], l: "Status", kind: "badge" },
    ],
    form: [
      { k: "vendedor", l: "Vendedor", req: true }, { k: "periodo", l: "Período" },
      { k: "consumiveis", l: "Consumíveis (R$)", type: "money" }, { k: "comissao", l: "Comissão (R$)", type: "money" },
      { k: "status", l: "Status", type: "select", opts: ["A APURAR", "APURADA", "PAGA"] },
    ],
    filters: [{ k: ["status", "situacao"], l: "Status" }],
    search: ["vendedor", "nome", "consultor", "periodo"],
    sum: ["consumiveis", "comissao"],
  },
  comRep: {
    col: "comissoes_representantes", icon: "chart", one: "lançamento", many: "Comissões · representantes",
    desc: "Comissões de representantes por período.",
    cols: [
      { k: ["representante", "nome", "vendedor"], l: "Representante", w: "strong" },
      { k: ["periodo", "mes", "competencia"], l: "Período" },
      { k: ["vendas", "totalVendas", "valor"], l: "Vendas", kind: "money", num: true },
      { k: ["comissao", "valorComissao", "totalComissao"], l: "Comissão", kind: "money", num: true },
      { k: ["status", "situacao"], l: "Status", kind: "badge" },
    ],
    form: [
      { k: "representante", l: "Representante", req: true }, { k: "periodo", l: "Período" },
      { k: "vendas", l: "Vendas (R$)", type: "money" }, { k: "comissao", l: "Comissão (R$)", type: "money" },
      { k: "status", l: "Status", type: "select", opts: ["A APURAR", "APURADA", "PAGA"] },
    ],
    filters: [{ k: ["status", "situacao"], l: "Status" }],
    search: ["representante", "nome", "vendedor", "periodo"],
    sum: ["vendas", "comissao"],
  },
  custos: {
    col: "diretoria_custos_produtos", icon: "chart", one: "produto", many: "Custos & margens",
    desc: "Custo, preço e margem por produto — visão da diretoria.",
    cols: [
      { k: ["produto", "nome", "descricao", "modelo"], l: "Produto", w: "strong" },
      { k: ["fabricante", "marca", "categoria"], l: "Categoria" },
      { k: ["custo", "valorCusto", "custoUnitario"], l: "Custo", kind: "money", num: true },
      { k: ["preco", "precoVenda", "valorVenda"], l: "Preço", kind: "money", num: true },
      { k: ["margem", "margemPct"], l: "Margem", kind: "pct", num: true },
    ],
    form: [
      { k: "produto", l: "Produto", req: true }, { k: "categoria", l: "Categoria" },
      { k: "custo", l: "Custo (R$)", type: "money" }, { k: "preco", l: "Preço (R$)", type: "money" },
      { k: "margem", l: "Margem (%)", type: "number" },
    ],
    search: ["produto", "nome", "categoria", "modelo"],
    filters: [{ k: ["fabricante", "marca", "categoria"], l: "Categoria" }],
  },
  veiculos: {
    col: "veiculos_uso", icon: "truck", one: "veículo", many: "Veículos",
    desc: "Frota, uso e manutenção.",
    cols: [
      { k: ["placa", "veiculo", "identificador"], l: "Placa", w: "strong mono" },
      { k: ["modelo", "descricao", "veiculo"], l: "Veículo" },
      { k: ["motorista", "condutor", "usuario"], l: "Motorista" },
      { k: ["status", "situacao"], l: "Status", kind: "badge" },
      { k: ["km", "quilometragem", "odometro"], l: "KM", kind: "num", num: true },
      { k: ["dataSaida", "saida", "data"], l: "Saída", kind: "date" },
      { k: ["dataRetorno", "retorno", "previsao"], l: "Retorno", kind: "date" },
    ],
    form: [
      { k: "placa", l: "Placa", req: true }, { k: "modelo", l: "Veículo" }, { k: "motorista", l: "Motorista" },
      { k: "status", l: "Status", type: "select", opts: ["DISPONÍVEL", "EM USO", "EM MANUTENÇÃO"] },
      { k: "km", l: "KM", type: "number" }, { k: "dataSaida", l: "Saída", type: "date" }, { k: "dataRetorno", l: "Retorno", type: "date" },
      { k: "observacoes", l: "Observações", type: "textarea", full: true },
    ],
    filters: [{ k: ["status", "situacao"], l: "Status" }],
    search: ["placa", "modelo", "motorista", "veiculo"],
  },
  vendas: {
    col: "vendas_registradas", icon: "tag", one: "venda", many: "Saídas / vendas",
    desc: "Saídas de estoque e vendas registradas.",
    cols: [
      { k: ["numero", "pedido", "id"], l: "Nº", w: "strong" },
      { k: ["clienteNome", "cliente"], l: "Cliente" },
      { k: ["produto", "modelo", "descricao"], l: "Produto" },
      { k: ["quantidade", "qtd"], l: "Qtd", kind: "num", num: true },
      { k: ["valor", "total", "valorTotal"], l: "Valor", kind: "money", num: true },
      { k: ["data", "dataVenda", "criadoEm"], l: "Data", kind: "date" },
      { k: ["status", "situacao"], l: "Status", kind: "badge" },
    ],
    form: [
      { k: "numero", l: "Número" }, { k: "clienteNome", l: "Cliente" }, { k: "produto", l: "Produto" },
      { k: "quantidade", l: "Quantidade", type: "number" }, { k: "valor", l: "Valor (R$)", type: "money" },
      { k: "data", l: "Data", type: "date" },
      { k: "status", l: "Status", type: "select", opts: ["FATURADA", "PENDENTE", "CANCELADA"] },
    ],
    filters: [{ k: ["status", "situacao"], l: "Status" }],
    search: ["numero", "clienteNome", "cliente", "produto", "modelo"],
    sum: ["valor"],
  },
  usuarios: {
    col: "usuarios_permissoes", icon: "users", one: "usuário", many: "Usuários e acessos",
    desc: "Quem acessa o portal e quais módulos enxerga.",
    cols: [
      { k: ["nome", "displayName"], l: "Nome", w: "strong" },
      { k: ["email", "emailLower"], l: "E-mail" },
      { k: ["perfil", "role", "cargo"], l: "Perfil", kind: "badge" },
      { k: ["status", "ativo"], l: "Status", kind: "badge" },
      { k: ["ultimoAcesso", "lastLogin", "atualizadoEm"], l: "Último acesso", kind: "date" },
    ],
    form: [
      { k: "nome", l: "Nome" }, { k: "email", l: "E-mail", req: true },
      { k: "perfil", l: "Perfil", type: "select", opts: ["Técnico", "Comercial", "Financeiro", "Diretoria", "Master"] },
      { k: "status", l: "Status", type: "select", opts: ["ATIVO", "INATIVO"] },
    ],
    filters: [{ k: ["perfil", "role", "cargo"], l: "Perfil" }],
    search: ["nome", "email", "perfil", "role"],
  },
  notificacoes: {
    col: "notificacoes_app", icon: "bell", one: "notificação", many: "Notificações",
    desc: "Avisos internos do portal.",
    cols: [
      { k: ["titulo", "title"], l: "Título", w: "strong" },
      { k: ["mensagem", "message", "texto"], l: "Mensagem" },
      { k: ["tipo", "level", "nivel"], l: "Tipo", kind: "badge" },
      { k: ["dataISO", "criadoEm", "timestamp", "data"], l: "Quando", kind: "date" },
    ],
    form: [
      { k: "titulo", l: "Título", req: true }, { k: "mensagem", l: "Mensagem", type: "textarea", full: true },
    ],
    search: ["titulo", "mensagem"],
  },
};

/* ---------------------------------- leitura de campos ---------------------------------- */
export function pick(rec, keys, fallback = undefined) {
  if (!rec) return fallback;
  for (const k of keys) {
    const v = rec[k];
    if (v !== undefined && v !== null && v !== "") return v;
  }
  return fallback;
}
export function pickKey(rec, keys) {
  for (const k of keys) if (rec && rec[k] !== undefined && rec[k] !== null && rec[k] !== "") return k;
  return keys[0];
}
export function centsOf(rec) {
  if (rec == null) return null;
  const c = pick(rec, ["valorCentavos", "totalCentavos", "centavos"]);
  if (c !== undefined) return Number(c) / 100;
  const v = pick(rec, ["valor", "total", "valorTotal"]);
  return v === undefined ? null : Number(v);
}

export function cellText(col, rec) {
  const raw = pick(rec, col.k, "");
  if (col.kind === "money") return Number(raw) ? Number(raw).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "—";
  if (col.kind === "cents") { const v = Number(raw) / 100; return isFinite(v) ? v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "—"; }
  if (col.kind === "date") {
    const d = raw?.toDate ? raw.toDate() : raw ? new Date(typeof raw === "number" ? (raw < 1e12 ? raw * 1000 : raw) : raw) : null;
    return d && !isNaN(d) ? d.toLocaleDateString("pt-BR") : "—";
  }
  if (col.kind === "pct") return raw === "" ? "—" : Number(raw).toLocaleString("pt-BR") + "%";
  if (col.kind === "num") return raw === "" ? "—" : Number(raw).toLocaleString("pt-BR");
  if (typeof raw === "boolean") return raw ? "Sim" : "Não";
  if (raw === "" || raw == null) return "—";
  return String(raw);
}

/* ---------------------------------- acesso a dados ---------------------------------- */
const LS = (e) => `cij.demo.${e}`;

function demoLoad(entity) {
  try {
    const raw = localStorage.getItem(LS(entity));
    if (raw) return JSON.parse(raw);
  } catch { /* ignora */ }
  const seed = DEMO[entity] ? DEMO[entity]() : [];
  localStorage.setItem(LS(entity), JSON.stringify(seed));
  return seed;
}
function demoSave(entity, rows) { localStorage.setItem(LS(entity), JSON.stringify(rows)); }
export function resetDemo() {
  Object.keys(ENT).forEach((e) => localStorage.removeItem(LS(e)));
}

async function fsCol(entity) {
  const m = await import("./core.js");
  const mod = await import("https://www.gstatic.com/firebasejs/" + ((window.CIJ_CONFIG && window.CIJ_CONFIG.firebaseVersion) || "11.6.1") + "/firebase-firestore.js");
  return mod.collection(m.session.db, ...BASE, ENT[entity].col);
}

export async function list(entity) {
  if (session.mode !== "live") return demoLoad(entity).slice().sort(sortByDate);
  const m = await import("./core.js");
  const v = (window.CIJ_CONFIG && window.CIJ_CONFIG.firebaseVersion) || "11.6.1";
  const mod = await import(`https://www.gstatic.com/firebasejs/${v}/firebase-firestore.js`);
  const snap = await mod.getDocs(mod.collection(m.session.db, ...BASE, ENT[entity].col));
  const rows = [];
  snap.forEach((d) => rows.push({ id: d.id, ...d.data() }));
  return rows.sort(sortByDate);
}

const DATE_KEYS = ["atualizadoEmISO", "criadoEmISO", "createdAt", "dataISO", "data", "criadoEm", "dataAbertura", "timestamp", "dataEntrada", "dataVenda"];
function sortByDate(a, b) {
  const da = dateScore(pick(a, DATE_KEYS, 0));
  const db = dateScore(pick(b, DATE_KEYS, 0));
  return db - da;
}
function dateScore(v) {
  if (!v) return 0;
  if (v?.toDate) return v.toDate().getTime();
  if (typeof v === "number") return v < 1e12 ? v * 1000 : v;
  const d = new Date(v).getTime();
  return isNaN(d) ? 0 : d;
}

export async function save(entity, rec) {
  const id = rec.id || uid();
  const clean = { ...rec, id, atualizadoEmISO: new Date().toISOString() };
  if (session.mode !== "live") {
    const rows = demoLoad(entity);
    const i = rows.findIndex((r) => r.id === id);
    if (i >= 0) rows[i] = { ...rows[i], ...clean }; else rows.unshift(clean);
    demoSave(entity, rows);
    return clean;
  }
  const m = await import("./core.js");
  const v = (window.CIJ_CONFIG && window.CIJ_CONFIG.firebaseVersion) || "11.6.1";
  const mod = await import(`https://www.gstatic.com/firebasejs/${v}/firebase-firestore.js`);
  const { id: _omit, ...data } = clean;
  await mod.setDoc(mod.doc(m.session.db, ...BASE, ENT[entity].col, id), data, { merge: true });
  return clean;
}

export async function remove(entity, id) {
  if (session.mode !== "live") {
    demoSave(entity, demoLoad(entity).filter((r) => r.id !== id));
    return;
  }
  const m = await import("./core.js");
  const v = (window.CIJ_CONFIG && window.CIJ_CONFIG.firebaseVersion) || "11.6.1";
  const mod = await import(`https://www.gstatic.com/firebasejs/${v}/firebase-firestore.js`);
  await mod.deleteDoc(mod.doc(m.session.db, ...BASE, ENT[entity].col, id));
}

/* total de um campo somável (respeita centavos) */
export function sumField(rows, keys) {
  return rows.reduce((acc, r) => {
    const c = pick(r, ["valorCentavos", "totalCentavos", "centavos"]);
    const v = pick(r, keys, c !== undefined ? c / 100 : 0);
    return acc + (Number(v) || 0);
  }, 0);
}

/* ---------------------------------- dados de demonstração ---------------------------------- */
const NOMES = ["Metalúrgica Aurora", "Supermercados Bom Preço", "Frigorífico Vale Verde", "Indústria Nova Era", "Distribuidora Sol Nascente", "Laticínios Serra Azul", "Atacadão Central", "Hospital São Rafael", "Agropecuária Campo Belo", "Transportes Rota Sul", "Padaria Pão de Ouro", "Química Paulista"];
const MODELOS = ["Balança Prix 4", "Balança Toledo 9091", "Impressora Zebra GK420", "Leitor Honeywell 1900", "Balança de Plataforma 300kg", "Impressora Argox OS-214", "Checkout CIJ Touch", "Leitor Codesys"];
const CIDADES = [["São Paulo", "SP"], ["Campinas", "SP"], ["Curitiba", "PR"], ["Belo Horizonte", "MG"], ["Santo André", "SP"], ["Joinville", "SC"]];
const ETAPAS = ["ENTRADA", "TRIAGEM", "ORÇAMENTOS", "AGENDAMENTO", "FINALIZADOS"];
const rand = (n) => Math.floor(Math.random() * n);
const pickR = (arr) => arr[rand(arr.length)];
function iso(daysAgo) { return new Date(Date.now() - daysAgo * 864e5).toISOString(); }

function genOs(n = 38) {
  return Array.from({ length: n }, (_, i) => {
    const etapa = ETAPAS[rand(ETAPAS.length)];
    const [cidade, uf] = pickR(CIDADES);
    return {
      id: "demo-os-" + i, numero: String(2400 + i), clienteNome: pickR(NOMES), equipamento: pickR(MODELOS),
      numeroSerie: "SN" + (100000 + rand(899999)), etapa, cidade, uf,
      valor: etapa === "FINALIZADOS" ? 180 + rand(2400) : 120 + rand(900),
      descricao: pickR(["Não liga", "Erro de calibração", "Teclado sem resposta", "Revisão preventiva", "Troca de fonte", "Display apagado"]),
      criadoEmISO: iso(rand(60)), atualizadoEmISO: iso(rand(60)),
    };
  });
}

export const DEMO = {
  os: genOs,
  osr: () => Array.from({ length: 16 }, (_, i) => ({
    id: "demo-osr-" + i, numero: "OSR-" + (900 + i), clienteNome: pickR(NOMES), equipamento: pickR(MODELOS),
    assunto: pickR(["Suporte remoto", "Dúvida de configuração", "Erro na balança", "Solicitação de visita"]),
    status: pickR(["ABERTA", "EM ANDAMENTO", "FINALIZADA", "CANCELADA"]), data: iso(rand(120)),
  })),
  parque: () => Array.from({ length: 46 }, (_, i) => {
    const [cidade, uf] = pickR(CIDADES);
    return {
      id: "demo-parque-" + i, numeroSerie: "SN" + (200000 + i * 37), modelo: pickR(MODELOS),
      clienteNome: pickR(NOMES), status: pickR(["ATIVO", "ATIVO", "ATIVO", "EM MANUTENÇÃO", "INATIVO"]),
      garantiaAte: iso(-rand(700)), local: cidade + " · " + uf,
    };
  }),
  cert: () => Array.from({ length: 22 }, (_, i) => ({
    id: "demo-cert-" + i, numero: "CERT-" + (5100 + i), clienteNome: pickR(NOMES), equipamento: pickR(MODELOS),
    status: pickR(["PENDENTE", "EM REVISÃO", "APROVADO", "ENVIADO", "LIBERADO"]),
    dataCertificacao: iso(rand(90)), validade: iso(-rand(360)),
  })),
  pecas: () => Array.from({ length: 60 }, (_, i) => {
    const q = rand(60), m = 4 + rand(10);
    return {
      id: "demo-peca-" + i, codigo: "P" + String(10000 + i * 7), descricao: pickR(["Célula de carga 30kg", "Fonte chaveada 24V", "Display LCD 128x64", "Teclado membrana", "Cabo serial DB9", "Placa principal", "Rolete de tração", "Tecla de função", "Bateria interna 6V", "Etiqueta térmica"]),
      fabricante: pickR(["Toledo", "Zebra", "Honeywell", "CIJ", "Franken"]), endereco: pickR(["A1-03", "A2-11", "B1-07", "B3-02", "C2-09"]),
      quantidade: q, minimo: m, preco: (8 + rand(340)) + 0.9,
    };
  }),
  novos: () => Array.from({ length: 28 }, (_, i) => ({
    id: "demo-novo-" + i, codigo: "N" + (3000 + i), modelo: pickR(MODELOS), fabricante: pickR(["Toledo", "Zebra", "Honeywell", "CIJ"]),
    status: pickR(["DISPONÍVEL", "DISPONÍVEL", "RESERVADO", "FATURADO", "EM TRÂNSITO"]),
    quantidade: 1 + rand(6), valor: 900 + rand(7000), entrada: iso(rand(150)),
  })),
  geral: () => Array.from({ length: 30 }, (_, i) => ({
    id: "demo-geral-" + i, numeroSerie: "SN" + (400000 + i * 53), modelo: pickR(MODELOS), fabricante: pickR(["Toledo", "Zebra", "CIJ"]),
    status: pickR(["DISPONÍVEL", "DEMONSTRAÇÃO", "USADO", "USADO", "BAIXADO"]), valor: 500 + rand(3500), dataEntrada: iso(rand(300)),
  })),
  requisicoes: () => Array.from({ length: 20 }, (_, i) => ({
    id: "demo-req-" + i, numero: "RM-" + (700 + i), solicitante: pickR(["Carlos", "Fernanda", "Diego", "Mariana", "Rafael"]),
    material: pickR(["Célula de carga 30kg", "Cabo serial DB9", "Teclado membrana", "Fonte chaveada 24V"]),
    quantidade: 1 + rand(4), status: pickR(["PENDENTE", "APROVADA", "BAIXADA", "RECUSADA"]), data: iso(rand(45)),
  })),
  clientes: () => Array.from({ length: 26 }, (_, i) => {
    const [cidade, uf] = pickR(CIDADES);
    const nome = NOMES[i % NOMES.length] + (i >= NOMES.length ? " " + (i + 1) : "");
    return {
      id: "demo-cli-" + i, nomeFantasia: nome, razaoSocial: nome + " Ltda", cpfCnpj: "12." + (300 + rand(600)) + ".456/0001-" + (10 + rand(89)),
      telefone: "(11) 9" + (6000 + rand(3999)) + "-" + (1000 + rand(8999)), email: "contato@" + norm(nome).replace(/[^a-z0-9]/g, "").slice(0, 10) + ".com.br",
      cidade, uf, endereco: "Av. Principal, " + (100 + rand(1900)),
    };
  }),
  equipamentos: () => MODELOS.map((m, i) => ({ id: "demo-eq-" + i, modelo: m, fabricante: pickR(["Toledo", "Zebra", "Honeywell", "CIJ"]), tipo: pickR(["Balança", "Impressora", "Leitor", "Terminal"]), observacoes: "" })),
  consumiveis: () => Array.from({ length: 24 }, (_, i) => ({
    id: "demo-cons-" + i, codigo: "C" + (4000 + i), descricao: pickR(["Etiqueta térmica 40x60", "Ribbon cera 110mm", "Papel bobina 57mm", "Cartucho de tinta"]),
    fabricante: pickR(["Zebra", "Argox", "Toledo"]), valor: 25 + rand(220), comissao: 5 + rand(10),
  })),
  precos: () => Array.from({ length: 10 }, (_, i) => ({
    id: "demo-tab-" + i, nome: "Tabela " + (["Linha Azul", "Consumíveis", "Serviços", "Peças"][i % 4]) + " " + (2026), descricao: "Vigência comercial", vigencia: iso(-rand(200)), status: pickR(["ATIVA", "EM REVISÃO", "ARQUIVADA"]),
  })),
  despesas: () => {
    const cats = ["Combustível", "Pedágio", "Alimentação/Bebida", "Peças/Ferramentas", "Hotel", "Outros"];
    const cards = ["Mastercard 0067", "Mastercard 9553", "Visa 7543"];
    return Array.from({ length: 64 }, (_, i) => ({
      id: "demo-desp-" + i, data: iso(rand(28)), descricao: pickR(["Posto Shell", "Pedágio Rodoanel", "Almoço cliente", "Parafusos e buchas", "Hotel Viagem", "Estacionamento", "Material de escritório"]),
      categoria: pickR(cats), cartao: pickR(cards), relatorio: "REL-" + (3100 + rand(20)), valor: 28 + rand(680),
    }));
  },
  comAzul: () => {
    const v = ["Ana Souza", "Bruno Lima", "Carla Dias", "Eduardo Prado", "Juliana Mattos"];
    return v.flatMap((nome, vi) => ["2026-10", "2026-11", "2026-12"].map((p, pi) => ({ id: `demo-az-${vi}-${pi}`, vendedor: nome, periodo: p, vendas: 18000 + rand(42000), comissao: 900 + rand(2600), status: pickR(["A APURAR", "APURADA", "PAGA"]) })));
  },
  comCons: () => {
    const v = ["Ana Souza", "Bruno Lima", "Diego Reis", "Marta Alves"];
    return v.flatMap((nome, vi) => ["2026-10", "2026-11", "2026-12"].map((p, pi) => ({ id: `demo-cc-${vi}-${pi}`, vendedor: nome, periodo: p, consumiveis: 4200 + rand(9000), comissao: 210 + rand(800), status: pickR(["A APURAR", "APURADA", "PAGA"]) })));
  },
  comRep: () => {
    const r = ["Representações Silva", "Norte Comercial", "Sul Rep", "Horizonte Representações"];
    return r.flatMap((nome, vi) => ["2026-10", "2026-11", "2026-12"].map((p, pi) => ({ id: `demo-cr-${vi}-${pi}`, representante: nome, periodo: p, vendas: 22000 + rand(50000), comissao: 1500 + rand(3000), status: pickR(["A APURAR", "APURADA", "PAGA"]) })));
  },
  custos: () => Array.from({ length: 18 }, (_, i) => {
    const custo = 80 + rand(900), margem = 18 + rand(34);
    return { id: "demo-custo-" + i, produto: pickR(MODELOS), categoria: pickR(["Balanças", "Impressoras", "Leitores", "Acessórios"]), custo, preco: Math.round(custo * (1 + margem / 100)), margem };
  }),
  veiculos: () => ["ABC1D23", "EFG4H56", "HIJ7K89", "LMN0P12", "QRS3T45"].map((placa, i) => ({
    id: "demo-veic-" + i, placa, modelo: pickR(["Fiat Fiorino", "VW Saveiro", "Renault Kangoo", "Fiat Strada"]), motorista: pickR(["Carlos", "Diego", "Rafael", "Mariana"]),
    status: pickR(["DISPONÍVEL", "EM USO", "EM MANUTENÇÃO"]), km: 30000 + rand(120000), dataSaida: iso(rand(20)), dataRetorno: iso(-rand(10)),
  })),
  vendas: () => Array.from({ length: 30 }, (_, i) => ({
    id: "demo-venda-" + i, numero: "VD-" + (1200 + i), clienteNome: pickR(NOMES), produto: pickR(MODELOS), quantidade: 1 + rand(3),
    valor: 900 + rand(8000), data: iso(rand(90)), status: pickR(["FATURADA", "FATURADA", "PENDENTE", "CANCELADA"]),
  })),
  usuarios: () => ["adm@grupocij.com.br", "marcos@grupocij.com.br", "tecnico1@grupocij.com.br", "comercial@grupocij.com.br", "financeiro@grupocij.com.br"].map((email, i) => ({
    id: "demo-user-" + i, nome: email.split("@")[0].replace(/^\w/, (c) => c.toUpperCase()), email, perfil: ["Master", "Diretoria", "Técnico", "Comercial", "Financeiro"][i], status: "ATIVO", ultimoAcesso: iso(rand(12)),
  })),
  notificacoes: () => [
    { id: "n1", titulo: "3 ordens sem movimentação há 5 dias", mensagem: "Assistência · triagem pendente", tipo: "warning", dataISO: iso(0.2) },
    { id: "n2", titulo: "12 peças abaixo do estoque mínimo", mensagem: "Estoque de peças", tipo: "info", dataISO: iso(1.1) },
    { id: "n3", titulo: "Comissões de novembro apuradas", mensagem: "Comissões · linha Azul", tipo: "success", dataISO: iso(3) },
  ],
};

