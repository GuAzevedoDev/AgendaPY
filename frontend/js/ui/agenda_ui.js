import { escapeHtml } from "../utils/html.js";

// Quantos horarios livres aparecem em cada faixa antes do "+N"
const LIVRES_VISIVEIS = 6;

const ICONE_OBSERVACAO = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 9H15"/><path d="M9 13H15"/><path d="M9 17H12"/></svg>`;

const ICONE_MAIS = `<svg width="4" height="14" viewBox="0 0 4 13" fill="currentColor" aria-hidden="true"><circle cx="1.7" cy="1.4" r="1.4"/><circle cx="1.7" cy="6.4" r="1.4"/><circle cx="1.7" cy="11.3" r="1.4"/></svg>`;

const FORMAS_PAGAMENTO = { pix: "Pix", debito: "Débito", credito: "Crédito", dinheiro: "Dinheiro" };

export function obterPeriodo(horario) {
  const hora = parseInt(horario.split(":")[0], 10);
  if (hora < 12) {
    return "manha";
  } else if (hora < 18) {
    return "tarde";
  } else {
    return "noite";
  }
}

// Monta a lista do dia: cards dos agendamentos e, entre eles, faixas com os horarios livres
export function mostrar_agenda_horarios(dados, agendaDiv, dataDiaAtivo) {
  const linhas = [];
  let livres = [];

  const fecharFaixaLivre = () => {
    if (livres.length) linhas.push(faixaLivre(livres, dataDiaAtivo));
    livres = [];
  };

  dados.forEach((horario) => {
    if (horario.status === "Livre") {
      // Uma faixa livre nao atravessa periodos (manha/tarde/noite), para o filtro funcionar
      if (livres.length && obterPeriodo(livres[0].hora) !== obterPeriodo(horario.hora)) {
        fecharFaixaLivre();
      }
      livres.push(horario);
    } else {
      fecharFaixaLivre();
      linhas.push(cardAgendamento(horario, dataDiaAtivo));
    }
  });
  fecharFaixaLivre();

  agendaDiv.innerHTML = linhas.join("");
  inserirLinhaAgora(agendaDiv, dataDiaAtivo);
}

function faixaLivre(livres, dataDiaAtivo) {
  const primeira = livres[0].hora;
  const botoes = livres
    .map((horario, indice) => {
      const extra = indice >= LIVRES_VISIVEIS ? " slot-extra" : "";
      return `<button type="button" class="botaoAgenda slot-livre${extra}" data-hora="${horario.hora}" data-data="${dataDiaAtivo}" aria-label="Agendar às ${horario.hora}">${horario.hora}</button>`;
    })
    .join("");
  const restantes = livres.length - LIVRES_VISIVEIS;
  const verMais = restantes > 0
    ? `<button type="button" class="ver-mais-livres">+${restantes}</button>`
    : "";

  return `<div class="horarioTudo livre-grupo" data-periodo="${obterPeriodo(primeira)}">
    <div class="horario" data-hora="${primeira}" data-status="Livre">Livre</div>
    <div class="livres">${botoes}${verMais}</div>
  </div>`;
}

function cardAgendamento(horario, dataDiaAtivo) {
  const pago = horario.status === "confirmado";
  const servicos = Array.isArray(horario.servico) ? horario.servico : [horario.servico].filter(Boolean);
  const formaPagamento = FORMAS_PAGAMENTO[horario.formaPagamento] || horario.formaPagamento || "";

  const tag = pago
    ? `<span class="tag-status pago">Pago · ${formatarValor(horario.valorPago)}</span>`
    : `<span class="tag-status receber">A receber</span>`;

  const info = [horario.numeroCliente, pago ? formaPagamento : ""].filter(Boolean).map(escapeHtml).join(" · ");

  const chips = servicos.map((s) => `<span class="chip-servico">${escapeHtml(s)}</span>`).join("");

  const observacao = horario.observacao
    ? `<p class="card-observacao">${ICONE_OBSERVACAO}<span>${escapeHtml(horario.observacao)}</span></p>`
    : "";
  const opcaoObservacao = horario.observacao ? '<li class="opcao-observacao">Ver observações</li>' : "";

  const registrar = pago
    ? ""
    : `<button type="button" class="btn-registrar-pag">Registrar pagamento</button><button type="button" class="btn-editar-card">Editar</button>`;

  const classes = `horarioTudo ${horario.status}${pago ? " ativoPag" : ""}`;
  const dadosPagamento = pago
    ? ` data-valorPago="${escapeHtml(horario.valorPago)}" data-formaPag="${escapeHtml(horario.formaPagamento)}"`
    : "";

  return `<div class="${classes}" data-id="${escapeHtml(horario.id)}" data-numero="${escapeHtml(horario.numeroCliente)}" data-servicos="${escapeHtml(JSON.stringify(servicos))}" data-periodo="${obterPeriodo(horario.hora)}" data-data="${dataDiaAtivo}" data-hora="${horario.hora}"${dadosPagamento} data-nomeCliente="${escapeHtml(horario.cliente)}" data-servico="${escapeHtml(servicos.join(", "))}" data-observacao="${escapeHtml(horario.observacao)}">
    <div class="horario" data-hora="${horario.hora}" data-status="${horario.status}">${horario.hora}</div>
    <div class="status card-agendamento">
      <div class="card-topo">
        <p class="cliente">${escapeHtml(horario.cliente)}</p>
        <div class="card-topo-direita">
          ${tag}
          <div class="detalhes" role="button" tabindex="0" aria-label="Mais opções">
            ${ICONE_MAIS}
            <ul class="detalhes-menu">
              <li class="opcao-editar">Editar agendamento</li>
              <li class="opcao-pagamento">${pago ? "Ver pagamento" : "Registrar pagamento"}</li>
              ${opcaoObservacao}
              <li class="opcao-excluir">Excluir horário</li>
            </ul>
          </div>
        </div>
      </div>
      ${info ? `<p class="card-info">${info}</p>` : ""}
      <div class="card-servicos">${chips}</div>
      ${observacao}
      ${registrar ? `<div class="card-acoes">${registrar}</div>` : ""}
    </div>
  </div>`;
}

function formatarValor(valor) {
  const numero = Number(valor) || 0;
  return numero.toLocaleString("pt-br", { style: "currency", currency: "BRL" });
}

// Linha "agora" entre os horarios, so quando o dia aberto e hoje
function inserirLinhaAgora(agendaDiv, dataDiaAtivo) {
  const agora = new Date();
  const [dia, mes, ano] = dataDiaAtivo.split("/").map(Number);
  if (dia !== agora.getDate() || mes !== agora.getMonth() + 1 || ano !== agora.getFullYear()) return;

  const horaAgora = `${String(agora.getHours()).padStart(2, "0")}:${String(agora.getMinutes()).padStart(2, "0")}`;
  const linha = document.createElement("div");
  linha.className = "linha-agora";
  linha.dataset.periodo = obterPeriodo(horaAgora);
  linha.innerHTML = `<span>agora · ${horaAgora}</span>`;

  const proxima = [...agendaDiv.querySelectorAll(".horarioTudo")].find((linhaHorario) => {
    const slots = linhaHorario.querySelectorAll(".slot-livre");
    const hora = slots.length ? slots[slots.length - 1].dataset.hora : linhaHorario.dataset.hora;
    return hora > horaAgora;
  });

  if (proxima) {
    // Se o "agora" cai no meio de uma faixa livre, a linha fica logo depois dela
    const primeiraHora = proxima.classList.contains("livre-grupo")
      ? proxima.querySelector(".slot-livre").dataset.hora
      : proxima.dataset.hora;
    if (primeiraHora <= horaAgora) proxima.after(linha);
    else proxima.before(linha);
  }
}

// Resumo do dia no cabecalho: total, pagos e a receber
export function atualizarResumo(dados, elementoResumo) {
  if (!elementoResumo) return;
  const agendados = dados.filter((h) => h.status !== "Livre");
  const pagos = agendados.filter((h) => h.status === "confirmado").length;
  const receber = agendados.length - pagos;

  if (!agendados.length) {
    elementoResumo.innerHTML = `<span class="resumo-item">Nenhum agendamento</span>`;
    return;
  }

  const plural = agendados.length === 1 ? "agendamento" : "agendamentos";
  elementoResumo.innerHTML = `
    <span class="resumo-item">${agendados.length} ${plural}</span>
    ${pagos ? `<span class="resumo-item pago">${pagos} pago${pagos > 1 ? "s" : ""}</span>` : ""}
    ${receber ? `<span class="resumo-item receber">${receber} a receber</span>` : ""}`;
}

export function filtrarAgenda(filtroAtivo) {
  document.querySelectorAll(".agenda-horarios [data-periodo]").forEach((linha) => {
    const visivel = filtroAtivo === "tudo" || linha.dataset.periodo === filtroAtivo;
    linha.style.display = visivel ? "" : "none";
  });
}

export function atualizarTituloAgenda(nomeFuncionario) {
  const agendaTitulo = document.querySelector(".agenda-titulo");
  if (agendaTitulo) {
    const nome = String(nomeFuncionario || "");
    agendaTitulo.textContent = `Agenda de ${nome.charAt(0).toUpperCase()}${nome.slice(1)}`;
  }
}
