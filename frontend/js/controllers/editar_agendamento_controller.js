import * as agendaApi from "../api/agenda_api.js";
import { abreModal } from "../ui/modal_ui.js";
import { criarBuscaClientes, criarBuscaServicos, adicionarServico, lerServicos, iniciais } from "../ui/busca_ui.js";

const DIAS_CURTOS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MESES_CURTOS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

// Como o agendamento estava quando o modal abriu: o PUT so leva o que mudou
let original = null;
let agendamentoId = null;
let formaEscolhida = null;

const el = {};

export function iniciarEdicaoAgendamento() {
  el.modal = document.querySelector(".modal-editar");
  if (!el.modal) return;

  el.quando = el.modal.querySelector(".editar-quando");
  el.clienteAtual = el.modal.querySelector(".editar-cliente-atual");
  el.clienteBusca = el.modal.querySelector(".editar-cliente-busca");
  el.ajudaCliente = el.modal.querySelector(".editar-ajuda-cliente");
  el.nome = el.modal.querySelector(".editarNome");
  el.numero = el.modal.querySelector(".editarNumero");
  el.servicos = el.modal.querySelector(".editar-servicos");
  el.campoPagamento = el.modal.querySelector(".campo-pagamento");
  el.valor = el.modal.querySelector(".editarValor");
  el.formas = el.modal.querySelectorAll(".formas-pagamento button");
  el.observacao = el.modal.querySelector(".editarObservacao");
  el.aviso = el.modal.querySelector(".aviso-modal");
  el.salvar = el.modal.querySelector("#btnSalvarEdicao");

  // Mesma busca do novo agendamento (ui/busca_ui.js)
  criarBuscaClientes({
    input: el.nome,
    lista: el.modal.querySelector(".lista-editar-nomes"),
    aoEscolher: ({ nome, numero }) => {
      el.nome.value = nome;
      el.numero.value = numero || "";
      mostrarCliente(nome, numero);
    },
  });
  criarBuscaServicos({
    input: el.modal.querySelector(".editarServico"),
    lista: el.modal.querySelector(".lista-editar-servicos"),
    selecionados: el.servicos,
  });

  el.modal.querySelector(".trocar-cliente").addEventListener("click", () => {
    el.nome.value = "";
    el.numero.value = "";
    el.clienteAtual.hidden = true;
    el.clienteBusca.hidden = false;
    el.ajudaCliente.hidden = false;
    el.nome.focus();
  });

  el.formas.forEach((botao) => {
    botao.addEventListener("click", () => marcarForma(botao.dataset.forma));
  });

  el.modal.addEventListener("input", limparAviso);
  el.salvar.addEventListener("click", salvar);
}

// Abre a edicao com os dados do card da agenda
export function abrirEdicaoAgendamento(card) {
  const pago = card.classList.contains("confirmado");
  const servicos = lerJson(card.dataset.servicos, []);

  agendamentoId = card.dataset.id;
  original = {
    nome: card.dataset.nomecliente || "",
    numero: card.dataset.numero || "",
    servicos,
    valor: pago ? normalizarValor(card.dataset.valorpago) : null,
    forma: pago ? card.dataset.formapag || null : null,
    observacao: card.dataset.observacao || "",
  };

  el.quando.textContent = descreverQuando(card.dataset.data, card.dataset.hora);

  el.nome.value = original.nome;
  el.numero.value = original.numero;
  mostrarCliente(original.nome, original.numero);

  el.servicos.innerHTML = "";
  servicos.forEach((nome) => adicionarServico(el.servicos, nome));

  el.campoPagamento.hidden = !pago;
  el.valor.value = pago ? formatarValor(original.valor) : "";
  marcarForma(original.forma);

  el.observacao.value = original.observacao;
  limparAviso();
  abreModal("editar");
}

async function salvar() {
  const mudou = camposAlterados();

  if (!Object.keys(mudou).length) {
    mostrarAviso("Nada foi alterado.");
    return;
  }

  el.salvar.disabled = true;
  try {
    const resposta = await agendaApi.atualizarAgendamento(agendamentoId, mudou);
    if (resposta.sucesso) {
      window.location.reload();
      return;
    }
    mostrarAviso(resposta.mensagem || "Não foi possível salvar.");
  } catch (err) {
    console.error("Erro ao atualizar agendamento:", err);
    mostrarAviso("Não foi possível salvar. Tente novamente.");
  }
  el.salvar.disabled = false;
}

// Compara com o original e monta o PUT so com o que mudou
function camposAlterados() {
  const mudou = {};

  const nome = el.nome.value.trim();
  if (nome !== original.nome) {
    if (!nome) {
      mostrarAviso("Informe o nome da cliente.");
      return {};
    }
    mudou.nomeCliente = nome;
    mudou.numeroCliente = el.numero.value.trim();
  }

  const servicos = lerServicos(el.servicos);
  if ([...servicos].sort().join("|") !== [...original.servicos].sort().join("|")) {
    mudou.nomesServicos = servicos;
  }

  if (original.valor !== null) {
    const valor = normalizarValor(el.valor.value);
    if (valor !== original.valor) mudou.valorAgendamento = el.valor.value.trim();
    if (formaEscolhida !== original.forma) mudou.formaPagamento = formaEscolhida;
  }

  const observacao = el.observacao.value.trim();
  if (observacao !== original.observacao.trim()) mudou.observacao = observacao;

  return mudou;
}

function mostrarCliente(nome, numero) {
  el.clienteAtual.querySelector(".cliente-iniciais").textContent = iniciais(nome);
  el.clienteAtual.querySelector(".cliente-nome").textContent = nome;
  el.clienteAtual.querySelector(".cliente-numero").textContent = numero || "Sem número";
  el.clienteAtual.hidden = false;
  el.clienteBusca.hidden = true;
  el.ajudaCliente.hidden = true;
}

function marcarForma(forma) {
  formaEscolhida = forma || null;
  el.formas.forEach((botao) => {
    const ativo = botao.dataset.forma === formaEscolhida;
    botao.classList.toggle("ativo", ativo);
    botao.setAttribute("aria-pressed", String(ativo));
  });
  limparAviso();
}

function mostrarAviso(mensagem) {
  el.aviso.textContent = mensagem;
}

function limparAviso() {
  if (el.aviso) el.aviso.textContent = "";
}

// "60", "60.0" ou "60,00" -> 60 (para comparar com o original)
function normalizarValor(texto) {
  const numero = Number(String(texto ?? "").trim().replace(",", "."));
  return Number.isFinite(numero) ? Math.round(numero * 100) / 100 : NaN;
}

function formatarValor(valor) {
  return Number.isFinite(valor) ? valor.toFixed(2).replace(".", ",") : "";
}

function descreverQuando(data, hora) {
  const [dia, mes, ano] = String(data).split("/").map(Number);
  const d = new Date(ano, mes - 1, dia);
  return `${DIAS_CURTOS[d.getDay()]}, ${dia} ${MESES_CURTOS[mes - 1]} · ${hora}`;
}

function lerJson(texto, padrao) {
  try {
    return JSON.parse(texto);
  } catch {
    return padrao;
  }
}
