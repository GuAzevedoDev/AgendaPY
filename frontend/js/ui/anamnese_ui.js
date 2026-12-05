import { SECOES_ANAMNESE } from "../data/anamnese_perguntas.js";
import { renderizarSecao, lerRespostasSecao, ativarDependencias } from "./anamnese_campos.js";
import { escapeHtml } from "../utils/html.js";
import { iniciais } from "./busca_ui.js";

const ICONE_LIXEIRA = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7H20"/><path d="M10 11V17"/><path d="M14 11V17"/><path d="M6 7L7 19C7 20.1 7.9 21 9 21H15C16.1 21 17 20.1 17 19L18 7"/><path d="M9 7V4H15V7"/></svg>`;

// Uma linha por ficha (no celular vira card). Pendente -> "Avaliar"; concluida -> "Ver ficha"
export function renderizarTabela(fichas, corpoTabela) {
  corpoTabela.innerHTML = fichas
    .map(
      (ficha) => `
      <div class="ficha-linha" data-id="${ficha.id}">
        <div class="ficha-cliente">
          <span class="cliente-inicial">${escapeHtml(iniciais(ficha.nome))}</span>
          <div>
            <p class="ficha-nome">${escapeHtml(ficha.nome)}</p>
            <p class="ficha-numero">${escapeHtml(ficha.numero)}</p>
          </div>
        </div>
        <span class="ficha-data"><span class="ficha-rotulo">Recebida em </span>${escapeHtml(ficha.data)}</span>
        <span class="ficha-status">${renderizarStatusAvaliacao(ficha.avaliacao_concluida)}</span>
        <div class="ficha-acoes">
          <button type="button" class="btn-ver-ficha${ficha.avaliacao_concluida ? "" : " pendente"}" data-id="${ficha.id}">${ficha.avaliacao_concluida ? "Ver ficha" : "Avaliar"}</button>
          <button type="button" class="btn-excluir-ficha" data-id="${ficha.id}" aria-label="Excluir ficha de ${escapeHtml(ficha.nome)}" title="Excluir ficha">${ICONE_LIXEIRA}</button>
        </div>
      </div>`,
    )
    .join("");
}

function renderizarStatusAvaliacao(concluida) {
  if (concluida) {
    return `<span class="status-badge concluido">Concluída</span>`;
  }
  return `<span class="status-badge pendente">Pendente</span>`;
}

// "4 fichas · 2 pendentes"
export function atualizarContador(fichas, elementoContador) {
  const total = fichas.length;
  const pendentes = fichas.filter((ficha) => !ficha.avaliacao_concluida).length;
  const texto = `${total} ${total === 1 ? "ficha" : "fichas"}`;
  elementoContador.textContent = pendentes ? `${texto} · ${pendentes} ${pendentes === 1 ? "pendente" : "pendentes"}` : texto;
}

export function mostrarEstadoVazio(vazio, wrapperTabela, elementoVazio) {
  wrapperTabela.hidden = vazio;
  elementoVazio.hidden = !vazio;
}

export function preencherModal(ficha, elementos) {
  elementos.inicial.innerText = ficha.nome ? ficha.nome[0].toUpperCase() : "-";
  elementos.nome.innerText = ficha.nome;
  elementos.numero.innerText = ficha.numero;

  elementos.secoes.innerHTML = SECOES_ANAMNESE.map((secao) =>
    renderizarSecao(secao, ficha.respostas ? ficha.respostas[secao.id] : {}),
  ).join("");

  SECOES_ANAMNESE.forEach((secao) => ativarDependencias(elementos.secoes, secao));
}

export function lerRespostasModal(containerSecoes) {
  const respostas = {};

  SECOES_ANAMNESE.forEach((secao) => {
    const fieldset = containerSecoes.querySelector(`[data-secao-id="${secao.id}"]`);
    if (fieldset) {
      respostas[secao.id] = lerRespostasSecao(fieldset, secao);
    }
  });

  return respostas;
}
