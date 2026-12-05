import * as dom from "./dom.js";
import { escapeHtml } from "../utils/html.js";
import { iniciais } from "./busca_ui.js";

const MESES_CURTOS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

const SETA = `<svg class="cliente-seta" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6L15 12L9 18"/></svg>`;

export function mostrarClientes(clientes, listaClientes) {
  if (!clientes.length) {
    listaClientes.innerHTML = `<li class="clientes-vazio">Nenhuma cliente encontrada.</li>`;
    return;
  }

  listaClientes.innerHTML = clientes
    .map(
      (cliente) => `<li class="cliente-item" data-id="${cliente.id}" data-nome="${escapeHtml(cliente.nome)}" data-numero="${escapeHtml(cliente.numero)}" tabindex="0">
        <div class="cliente-inicial">${escapeHtml(iniciais(cliente.nome))}</div>
        <div class="cliente-info">
          <h3>${escapeHtml(cliente.nome)}</h3>
          <span>${escapeHtml(cliente.numero || "Sem número")}</span>
        </div>
        ${SETA}
      </li>`,
    )
    .join("");
}

export function atualizarContador(total) {
  const contador = document.querySelector(".clientes-contador");
  if (contador) contador.textContent = `${total} ${total === 1 ? "cliente" : "clientes"}`;
}

export function marcaClicado(clienteClicado, clientesItens) {
  clientesItens.forEach((item) => item.classList.remove("ativo"));
  clienteClicado.classList.add("ativo");
}

export function inserirHistoricoCima(nome, numero) {
  dom.nomeCliente.textContent = nome;
  dom.numeroCliente.textContent = numero || "Sem número";
  const inicial = document.querySelector(".cliente-detalhes-header .cliente-inicial");
  if (inicial) inicial.textContent = iniciais(nome);
}

export function atualizarMetricas(totalAgendamentos, ultimoAtendimento) {
  dom.metricaTotalAgendamentos.textContent = totalAgendamentos;
  dom.metricaUltimoAgendamento.textContent = ultimoAtendimento ? formatarData(ultimoAtendimento) : "—";
}

// Cada atendimento: data em destaque, hora, profissional e servicos em etiquetas
export function inserirHistorico(historico) {
  const [dia, mes] = String(historico.agendamento_data).split("/");
  const hora = String(historico.agendamento_horario || "").slice(0, 5);
  const profissional = String(historico.agendamento_profissional || "");
  const profissionalNome = profissional.charAt(0).toUpperCase() + profissional.slice(1);
  const servicos = (historico.servicos || [])
    .map((servico) => `<span class="chip-servico">${escapeHtml(servico)}</span>`)
    .join("");

  dom.listaUltimosAgendamentos.insertAdjacentHTML(
    "beforeend",
    `<div class="agendamento-historico-card">
      <div class="historico-data">
        <strong>${escapeHtml(dia)}</strong>
        <span>${MESES_CURTOS[Number(mes) - 1] || ""}</span>
      </div>
      <div class="historico-info">
        <p>${escapeHtml(hora)} · com ${escapeHtml(profissionalNome)}</p>
        <div class="historico-servicos">${servicos}</div>
      </div>
    </div>`,
  );
}

export function mostrarHistoricoVazio() {
  dom.listaUltimosAgendamentos.innerHTML = `<p class="historico-vazio">Ainda sem atendimentos.</p>`;
}

export function limparHistorico() {
  dom.listaUltimosAgendamentos.innerHTML = "";
}

export function limparDetalhesCliente() {
  dom.nomeCliente.textContent = "Selecione uma cliente";
  dom.numeroCliente.textContent = "";
  const inicial = document.querySelector(".cliente-detalhes-header .cliente-inicial");
  if (inicial) inicial.textContent = "—";
  atualizarMetricas(0, null);
  limparHistorico();
}

// "28/08/2026" -> "28 ago 2026"
function formatarData(texto) {
  const [dia, mes, ano] = String(texto).split("/");
  return `${Number(dia)} ${MESES_CURTOS[Number(mes) - 1] || ""} ${ano}`;
}
