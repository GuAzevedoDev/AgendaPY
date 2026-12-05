import * as agendaApi from "../api/agenda_api.js";
import { abreModal } from "../ui/modal_ui.js";
import { obterPeriodo } from "../ui/agenda_ui.js";
import { escapeHtml } from "../utils/html.js";
import { criarBuscaClientes, criarBuscaServicos, lerServicos, iniciais } from "../ui/busca_ui.js";

const DIAS = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];
const DIAS_CURTOS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const MESES_CURTOS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

let dataEscolhida = new Date();
let periodo = null;
let horariosDoDia = [];

const el = {};

export function iniciarNovoAgendamento() {
  el.modal = document.querySelector(".modal-agendamento");
  if (!el.modal) return;

  el.inputData = el.modal.querySelector(".dataCliente");
  el.inputHora = el.modal.querySelector(".horaCliente");
  el.grade = el.modal.querySelector(".grade-horarios");
  el.textoData = el.modal.querySelector(".modal-data-texto");
  el.abas = el.modal.querySelector(".periodo-modal");
  el.resumo = el.modal.querySelector(".resumo-agendamento");
  el.agendandoCom = el.modal.querySelector(".agendando-com");
  el.aviso = el.modal.querySelector(".aviso-modal");
  el.clienteBusca = el.modal.querySelector(".cliente-busca");
  el.clienteSelecionada = el.modal.querySelector(".cliente-selecionada");
  el.inputNome = el.modal.querySelector(".nomeCliente");
  el.inputNumero = el.modal.querySelector(".numeroCliente");
  el.servicos = el.modal.querySelector(".servicos-selecionados");

  // Botao "+ Novo agendamento" e o "+" flutuante do celular
  window.novoAgendamento = () => abrirNovoAgendamento();

  el.modal.querySelector(".dia-anterior").addEventListener("click", () => mudarDia(-1));
  el.modal.querySelector(".dia-seguinte").addEventListener("click", () => mudarDia(1));

  el.abas.querySelectorAll("button").forEach((botao) => {
    botao.addEventListener("click", () => {
      periodo = botao.dataset.periodo;
      renderizarGrade();
    });
  });

  el.grade.addEventListener("click", (evento) => {
    const botao = evento.target.closest(".slot-modal");
    if (!botao || botao.disabled) return;
    el.inputHora.value = botao.dataset.hora;
    limparAviso();
    renderizarGrade();
    atualizarResumo();
  });

  // Busca de cliente e de servicos (componente em ui/busca_ui.js)
  criarBuscaClientes({
    input: el.inputNome,
    lista: el.modal.querySelector(".lista-nomes"),
    aoEscolher: ({ nome, numero }) => {
      el.inputNome.value = nome;
      el.inputNumero.value = numero || "";
      mostrarClienteSelecionada(nome, numero);
    },
  });
  criarBuscaServicos({
    input: el.modal.querySelector(".servicoCliente"),
    lista: el.modal.querySelector(".lista-servicos"),
    selecionados: el.servicos,
  });

  el.modal.querySelector(".trocar-cliente").addEventListener("click", () => {
    el.inputNome.value = "";
    el.inputNumero.value = "";
    el.clienteSelecionada.hidden = true;
    el.clienteBusca.hidden = false;
    el.inputNome.focus();
    atualizarResumo();
  });

  el.inputNome.addEventListener("input", atualizarResumo);
  new MutationObserver(atualizarResumo).observe(el.servicos, { childList: true });
}

// Abre o modal; vindo de um horario livre da agenda, ja chega com o dia e a hora
export function abrirNovoAgendamento({ data, hora } = {}) {
  const diaAtivo = document.querySelector(".dias-calendario .dia.ativo");
  const base = data || (diaAtivo && diaAtivo.dataset.data);
  dataEscolhida = base ? lerData(base) : new Date();

  el.inputHora.value = hora || "";
  periodo = hora ? obterPeriodo(hora) : null;

  const profissional = document.querySelector(`.funcionario[data-id="${window.id_funcionario}"]`);
  el.agendandoCom.textContent = profissional ? profissional.dataset.nome : "";

  limparAviso();
  abreModal("agendamento");
  carregarHorarios();
}

function mudarDia(passo) {
  dataEscolhida.setDate(dataEscolhida.getDate() + passo);
  el.inputHora.value = "";
  periodo = null;
  carregarHorarios();
}

async function carregarHorarios() {
  const data = formatarData(dataEscolhida);
  el.inputData.value = data;
  el.textoData.textContent = `${DIAS[dataEscolhida.getDay()]}, ${dataEscolhida.getDate()} de ${MESES[dataEscolhida.getMonth()]}`;
  el.grade.innerHTML = `<p class="grade-mensagem">Carregando horários…</p>`;
  atualizarResumo();

  try {
    const resposta = await agendaApi.enviar_dia_clicado(data, window.id_funcionario);
    if (data !== el.inputData.value) return; // o usuario ja trocou de dia
    horariosDoDia = resposta.sucesso ? resposta.mensagem : [];
  } catch (err) {
    console.error("Erro ao carregar horários:", err);
    horariosDoDia = [];
  }

  if (!periodo) {
    const primeiroLivre = horariosDoDia.find((h) => h.status === "Livre");
    periodo = primeiroLivre ? obterPeriodo(primeiroLivre.hora) : "manha";
  }
  renderizarGrade();
}

function renderizarGrade() {
  el.abas.querySelectorAll("button").forEach((botao) => {
    const ativo = botao.dataset.periodo === periodo;
    botao.classList.toggle("ativo", ativo);
    botao.setAttribute("aria-pressed", String(ativo));
  });

  const doPeriodo = horariosDoDia.filter((h) => obterPeriodo(h.hora) === periodo);
  if (!doPeriodo.length) {
    el.grade.innerHTML = `<p class="grade-mensagem">Não foi possível carregar os horários.</p>`;
    return;
  }

  el.grade.innerHTML = doPeriodo
    .map((h) => {
      if (h.status !== "Livre") {
        return `<button type="button" class="slot-modal ocupado" disabled aria-label="${h.hora} ocupado">${h.hora}</button>`;
      }
      const ativo = h.hora === el.inputHora.value ? " ativo" : "";
      return `<button type="button" class="slot-modal${ativo}" data-hora="${h.hora}" aria-pressed="${Boolean(ativo)}">${h.hora}</button>`;
    })
    .join("");
}

function mostrarClienteSelecionada(nome, numero) {
  el.clienteSelecionada.querySelector(".cliente-iniciais").textContent = iniciais(nome);
  el.clienteSelecionada.querySelector(".cliente-nome").textContent = nome;
  el.clienteSelecionada.querySelector(".cliente-numero").textContent = numero || "Sem número";
  el.clienteBusca.hidden = true;
  el.clienteSelecionada.hidden = false;
  atualizarResumo();
}

// Rodape: o que vai ser marcado
function atualizarResumo() {
  const d = dataEscolhida;
  const quando = `${DIAS_CURTOS[d.getDay()]}, ${d.getDate()} ${MESES_CURTOS[d.getMonth()]}`;
  const hora = el.inputHora.value ? ` · ${el.inputHora.value}` : "";
  const servicos = lerServicos(el.servicos);
  const detalhes = [el.inputNome.value.trim(), servicos.join(", ")].filter(Boolean).join(" · ");

  el.resumo.innerHTML = `<strong>${escapeHtml(quando + hora)}</strong>${
    el.inputHora.value ? "" : '<span class="resumo-falta">Escolha um horário</span>'
  }${detalhes ? `<span>${escapeHtml(detalhes)}</span>` : ""}`;
}

function limparAviso() {
  if (el.aviso) el.aviso.textContent = "";
}

function lerData(texto) {
  const [dia, mes, ano] = texto.split("/").map(Number);
  return new Date(ano, mes - 1, dia);
}

function formatarData(data) {
  return `${data.getDate()}/${String(data.getMonth() + 1).padStart(2, "0")}/${data.getFullYear()}`;
}
