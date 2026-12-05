import { escapeHtml } from "../utils/html.js";
import * as clienteApi from "../api/cliente_api.js";
import * as servicoApi from "../api/servico_api.js";

// Campo com lista de sugestoes: digita, aparece a lista, escolhe com clique
// ou com as setas + Enter/Tab, Esc fecha. Usado no novo agendamento e na edicao.
export function criarBusca({ input, lista, buscar, renderizarItem, aoEscolher, textoVazio = "Nada encontrado" }) {
  let resultados = [];
  let indice = -1;

  function limpar() {
    lista.innerHTML = "";
    resultados = [];
    indice = -1;
  }

  function marcar() {
    const itens = lista.querySelectorAll("li[data-indice]");
    itens.forEach((item, i) => item.classList.toggle("ativo", i === indice));
    if (indice >= 0) itens[indice].scrollIntoView({ block: "nearest" });
  }

  function escolher(i) {
    const item = resultados[i];
    limpar();
    if (item) aoEscolher(item);
  }

  input.addEventListener("input", async () => {
    const termo = input.value.trim();
    if (!termo) {
      limpar();
      return;
    }

    try {
      const encontrados = await buscar(termo);
      if (input.value.trim() !== termo) return; // ja digitou outra coisa
      resultados = encontrados;
      indice = -1;
      lista.innerHTML = encontrados.length
        ? encontrados
            .map((item, i) => `<li data-indice="${i}" tabindex="-1">${renderizarItem(item, termo)}</li>`)
            .join("")
        : `<li class="busca-vazio">${escapeHtml(textoVazio)}</li>`;
    } catch (err) {
      console.error("Erro na busca:", err);
    }
  });

  lista.addEventListener("click", (evento) => {
    const item = evento.target.closest("li[data-indice]");
    if (item) escolher(Number(item.dataset.indice));
  });

  input.addEventListener("keydown", (evento) => {
    if (!resultados.length) return;

    switch (evento.key) {
      case "ArrowDown":
        evento.preventDefault();
        indice = Math.min(indice + 1, resultados.length - 1);
        marcar();
        break;
      case "ArrowUp":
        evento.preventDefault();
        indice = Math.max(indice - 1, 0);
        marcar();
        break;
      case "Enter":
      case "Tab":
        if (indice >= 0) {
          evento.preventDefault();
          escolher(indice);
        }
        break;
      case "Escape":
        evento.preventDefault();
        limpar();
        break;
    }
  });

  return { limpar };
}

// Busca de clientes: cada resultado vem como [id, nome, numero]
export function criarBuscaClientes({ input, lista, aoEscolher }) {
  return criarBusca({
    input,
    lista,
    buscar: (termo) => clienteApi.pegaNomes(termo),
    textoVazio: "Nenhuma cliente com esse nome. Ela será cadastrada ao agendar.",
    renderizarItem: ([, nome, numero], termo) =>
      `<span class="busca-icone">${escapeHtml(iniciais(nome))}</span><span class="busca-texto"><span class="nome-lista-nome">${destacar(nome, termo)}</span><span class="nome-lista-numero">${escapeHtml(numero || "Sem número")}</span></span>`,
    aoEscolher: ([, nome, numero]) => aoEscolher({ nome, numero }),
  });
}

// Busca de servicos: escolher vira uma etiqueta dentro de "selecionados"
export function criarBuscaServicos({ input, lista, selecionados }) {
  selecionados.addEventListener("click", (evento) => {
    const botao = evento.target.closest(".btn-servicos");
    if (botao) botao.closest(".servico-lista-ativo").remove();
  });

  return criarBusca({
    input,
    lista,
    buscar: (termo) => servicoApi.buscarServicos(termo),
    textoVazio: "Nenhum serviço encontrado",
    renderizarItem: ([, nome], termo) =>
      `<span class="busca-icone servico"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5V19"/><path d="M5 12H19"/></svg></span><span class="busca-texto"><span class="nome-lista-nome">${destacar(nome, termo)}</span></span>`,
    aoEscolher: ([, nome]) => {
      adicionarServico(selecionados, nome);
      input.value = "";
      input.focus();
    },
  });
}

export function adicionarServico(selecionados, nome) {
  const jaTem = [...selecionados.children].some((item) => item.dataset.servicoselecionado === nome);
  if (jaTem) return;

  const item = document.createElement("li");
  item.className = "servico-lista-ativo";
  item.dataset.servicoselecionado = nome;
  item.innerHTML = `
    <span></span>
    <div class="btn-servicos" role="button" tabindex="0" aria-label="Remover ${escapeHtml(nome)}">
      <svg width="10" height="10" viewBox="0 0 11 11" fill="none" aria-hidden="true">
        <path d="M0.338 0.338C0.79 -0.113 1.521 -0.113 1.972 0.338L5.007 3.373L8.042 0.338C8.493 -0.113 9.224 -0.113 9.676 0.338C10.127 0.79 10.127 1.521 9.676 1.973L6.641 5.007L9.676 8.042C10.127 8.493 10.127 9.224 9.676 9.676C9.224 10.127 8.493 10.127 8.042 9.676L5.007 6.641L1.973 9.676C1.521 10.127 0.79 10.127 0.338 9.676C-0.113 9.224 -0.113 8.493 0.338 8.042L3.373 5.007L0.338 1.972C-0.113 1.521 -0.113 0.79 0.338 0.338Z" fill="currentColor"/>
      </svg>
    </div>`;
  item.querySelector("span").textContent = nome;
  selecionados.appendChild(item);
}

export function lerServicos(selecionados) {
  return [...selecionados.querySelectorAll(".servico-lista-ativo")].map((item) => item.dataset.servicoselecionado);
}

export function iniciais(nome) {
  return String(nome || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0] || "")
    .join("")
    .toUpperCase();
}

// Deixa em negrito o trecho que bate com o que foi digitado
function destacar(texto, termo) {
  const original = String(texto || "");
  const posicao = original.toLowerCase().indexOf(String(termo || "").toLowerCase());
  if (!termo || posicao < 0) return escapeHtml(original);
  const fim = posicao + termo.length;
  return `${escapeHtml(original.slice(0, posicao))}<mark>${escapeHtml(original.slice(posicao, fim))}</mark>${escapeHtml(original.slice(fim))}`;
}
