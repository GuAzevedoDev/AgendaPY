import * as dom from "../ui/dom.js";
import * as agendaUI from "../ui/agenda_ui.js";
import * as agendaApi from "../api/agenda_api.js";
import { abreModal } from "../ui/modal_ui.js";
import { abrirNovoAgendamento } from "./novo_agendamento_controller.js";
import { abrirEdicaoAgendamento } from "./editar_agendamento_controller.js";

let dataPagActive = null;
let horaPagActive = null;
// Card aberto no modal de pagamento/detalhes (para o atalho "Editar agendamento")
let cardAtivo = null;

const DIAS_CURTOS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MESES_CURTOS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const FORMAS = { pix: "Pix", debito: "Débito", credito: "Crédito", dinheiro: "Dinheiro" };

export function iniciarAgenda() {
  inicializarFiltro();
  configurarAtalhosEditar();
  atualizarTituloAgenda();
  configurarGlobalClickCloser();
  configurarFormaPagRadioListener();
  configurarBotaoAtualizarPagamento();
}

export async function carregarAgendaDoDia(diaData) {
  try {
    const agenda = await agendaApi.enviar_dia_clicado(
      diaData,
      window.id_funcionario,
    );
    dom.agendaDiv.innerHTML = "";
    renderizaAgendamentos(agenda, diaData);
  } catch (err) {
    console.error("Erro ao carregar agenda do dia:", err);
  }
}

export function renderizaAgendamentos(agenda, diaData) {
  agendaUI.mostrar_agenda_horarios(agenda["mensagem"], dom.agendaDiv, diaData);
  agendaUI.atualizarResumo(agenda["mensagem"], document.querySelector(".agenda-resumo"));

  // Horario livre: abre o novo agendamento ja com o dia e a hora
  dom.agendaDiv.querySelectorAll(".slot-livre").forEach((botao) => {
    botao.addEventListener("click", () => {
      abrirNovoAgendamento({ data: botao.dataset.data, hora: botao.dataset.hora });
    });
  });

  // "+N" mostra o resto dos horarios livres daquela faixa
  dom.agendaDiv.querySelectorAll(".ver-mais-livres").forEach((botao) => {
    botao.addEventListener("click", () => {
      botao.closest(".livre-grupo").classList.add("mostrar-todos");
      botao.remove();
    });
  });

  dom.agendaDiv
    .querySelectorAll(".horarioTudo.ocupado, .horarioTudo.confirmado")
    .forEach((card) => configurarCardOcupadoOuConcluido(card));

  filtrarAgendaAtiva();
}

function configurarCardOcupadoOuConcluido(card) {
  const detalhesBotao = card.querySelector(".detalhes");
  const menu = card.querySelector(".detalhes-menu");

  if (detalhesBotao && menu) {
    detalhesBotao.addEventListener("click", (evento) => {
      evento.stopPropagation();
      document.querySelectorAll(".detalhes-menu").forEach((m) => {
        if (m !== menu) {
          m.classList.remove("ativo");
          m.parentElement.classList.remove("ativo");
        }
      });
      menu.classList.toggle("ativo");
      detalhesBotao.classList.toggle("ativo");
    });

    const opcaoEditar = menu.querySelector(".opcao-editar");
    if (opcaoEditar) {
      opcaoEditar.addEventListener("click", (evento) => {
        evento.stopPropagation();
        menu.classList.remove("ativo");
        detalhesBotao.classList.remove("ativo");
        abrirEdicaoAgendamento(card);
      });
    }

    const opcaoPagamento = menu.querySelector(".opcao-pagamento");
    if (opcaoPagamento) {
      opcaoPagamento.addEventListener("click", (evento) => {
        evento.stopPropagation();
        menu.classList.remove("ativo");
        detalhesBotao.classList.remove("ativo");
        card.click();
      });
    }
      const opcaoObservacao = menu.querySelector(".opcao-observacao");
      if (opcaoObservacao) {
        opcaoObservacao.addEventListener("click", (evento) => {
          evento.stopPropagation();
          menu.classList.remove("ativo");
          detalhesBotao.classList.remove("ativo");
          let observacaoTexto = document.querySelector(".observacao-texto")
          observacaoTexto.textContent = card.dataset.observacao
          abreModal("observacao")
          
        });
      }
    const opcaoExcluir = menu.querySelector(".opcao-excluir");
    if (opcaoExcluir) {
      opcaoExcluir.addEventListener("click", async (evento) => {
        evento.stopPropagation();
        menu.classList.remove("ativo");
        detalhesBotao.classList.remove("ativo");

        const dataAgendamento = card.dataset.data;
        const horaAgendamento = card.dataset.hora;

        if (
          confirm(
            `Deseja realmente excluir o agendamento de ${dataAgendamento} às ${horaAgendamento}?`,
          )
        ) {
          try {
            const dados = await agendaApi.excluir_horario(
              window.id_funcionario,
              dataAgendamento,
              horaAgendamento,
            );
            if (dados.sucesso === true || dados.mensagem === true) {
              window.location.reload();
            } else {
              alert(
                "Erro ao excluir horário: " +
                  (dados.mensagem || "Erro desconhecido"),
              );
            }
          } catch (err) {
            console.error("Erro na requisição de exclusão:", err);
            alert("Ocorreu um erro técnico ao tentar excluir o horário.");
          }
        }
      });
    }
  }

  const botaoRegistrar = card.querySelector(".btn-registrar-pag");
  if (botaoRegistrar) {
    botaoRegistrar.addEventListener("click", (evento) => {
      evento.stopPropagation();
      card.click();
    });
  }

  // Atalho: editar antes de registrar o pagamento
  const botaoEditar = card.querySelector(".btn-editar-card");
  if (botaoEditar) {
    botaoEditar.addEventListener("click", (evento) => {
      evento.stopPropagation();
      abrirEdicaoAgendamento(card);
    });
  }

  card.addEventListener("click", () => {
    cardAtivo = card;
    if (card.classList.contains("ativoPag")) {
      preencherDetalhesPagamento(card);
      abreModal("detalhes");
    } else {
      dataPagActive = card.dataset.data;
      horaPagActive = card.dataset.hora;
      document.querySelector(".pagamento-quem").textContent =
        `${card.dataset.nomecliente} · ${descreverQuando(card.dataset.data, card.dataset.hora)}`;
      document.querySelector(".modal-valor .aviso-modal").textContent = "";
      abreModal("valor");
    }
  });
}

function preencherDetalhesPagamento(card) {
  const valor = Number(card.dataset.valorpago) || 0;
  const forma = FORMAS[card.dataset.formapag] || card.dataset.formapag || "";

  document.querySelector(".detalhes-cliente").textContent = card.dataset.nomecliente || "";
  document.querySelector(".valor-detalhes").textContent = valor.toLocaleString("pt-br", { style: "currency", currency: "BRL" });
  document.querySelector(".pagamento-detalhes").textContent = forma ? `via ${forma}` : "";
  document.querySelector(".data-detalhes").textContent = descreverData(card.dataset.data);
  document.querySelector(".hora-detalhes").textContent = card.dataset.hora;

  const servicos = document.querySelector(".servico-detalhes");
  servicos.innerHTML = "";
  let lista = [];
  try {
    lista = JSON.parse(card.dataset.servicos || "[]");
  } catch {
    lista = [];
  }
  lista.forEach((nome) => {
    const chip = document.createElement("span");
    chip.className = "chip-servico";
    chip.textContent = nome;
    servicos.appendChild(chip);
  });
}

// "Conferir ou editar" no pagamento e "Editar agendamento" nos detalhes
function configurarAtalhosEditar() {
  const doPagamento = document.querySelector(".link-editar-pagamento");
  if (doPagamento) {
    doPagamento.addEventListener("click", () => {
      document.querySelector(".modal-valor").close();
      if (cardAtivo) abrirEdicaoAgendamento(cardAtivo);
    });
  }

  const dosDetalhes = document.querySelector(".link-editar-detalhes");
  if (dosDetalhes) {
    dosDetalhes.addEventListener("click", () => {
      document.querySelector(".modal-detalhes").close();
      if (cardAtivo) abrirEdicaoAgendamento(cardAtivo);
    });
  }
}

function descreverData(texto) {
  const [dia, mes, ano] = String(texto).split("/").map(Number);
  const data = new Date(ano, mes - 1, dia);
  return `${DIAS_CURTOS[data.getDay()]}, ${dia} ${MESES_CURTOS[mes - 1]} ${ano}`;
}

function descreverQuando(texto, hora) {
  const [dia, mes, ano] = String(texto).split("/").map(Number);
  const data = new Date(ano, mes - 1, dia);
  return `${DIAS_CURTOS[data.getDay()]}, ${dia} ${MESES_CURTOS[mes - 1]} · ${hora}`;
}

function configurarBotaoAtualizarPagamento() {
  const botaoEnviar = document.querySelector("#btnAtualizar");
  if (!botaoEnviar) return;

  botaoEnviar.addEventListener("click", async () => {
    const inputValor = document.querySelector(".valorAgendamento");
    const formaPagamento = document.querySelector(
      'input[name="formaPag"]:checked',
    );
    const aviso = document.querySelector(".modal-valor .aviso-modal");

    if (!formaPagamento) {
      if (aviso) aviso.innerHTML = "Selecione uma forma de pagamento";
      return;
    }

    try {
      const dados = await agendaApi.adicionarPagamento(
        window.id_funcionario,
        inputValor.value,
        formaPagamento.id,
        dataPagActive,
        horaPagActive,
      );

      if (dados["sucesso"] === true) {
        window.location.reload();
      } else {
        if (aviso) aviso.textContent = dados["mensagem"] || "Não foi possível registrar o pagamento";
      }
    } catch (err) {
      console.error("Erro ao atualizar pagamento:", err);
      if (aviso) aviso.textContent = "Não foi possível registrar o pagamento. Tente novamente.";
    }
  });
}

function configurarFormaPagRadioListener() {
  document.querySelectorAll('input[name="formaPag"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      const aviso = document.querySelector(".modal-valor .aviso-modal");
      if (aviso) aviso.textContent = "";
    });
  });
}

function configurarGlobalClickCloser() {
  document.addEventListener("click", () => {
    document.querySelectorAll(".detalhes-menu").forEach((m) => {
      m.classList.remove("ativo");
    });
    document.querySelectorAll(".detalhes").forEach((d) => {
      d.classList.remove("ativo");
    });
  });
}

// Abas Dia inteiro / Manha / Tarde / Noite
function inicializarFiltro() {
  const abas = document.querySelector(".filtro-periodo");
  if (!abas) return;

  abas.querySelectorAll("button").forEach((botao) => {
    botao.addEventListener("click", () => {
      abas.querySelectorAll("button").forEach((b) => {
        b.classList.toggle("ativo", b === botao);
        b.setAttribute("aria-pressed", String(b === botao));
      });
      abas.dataset.filtro = botao.dataset.opcao;
      filtrarAgendaAtiva();
    });
  });
}

function filtrarAgendaAtiva() {
  const abas = document.querySelector(".filtro-periodo");
  const filtroAtivo = (abas && abas.dataset.filtro) || "tudo";
  agendaUI.filtrarAgenda(filtroAtivo);
}

function atualizarTituloAgenda() {
  const agendaTitulo = document.querySelector(".agenda-titulo");
  if (!agendaTitulo) return;

  const funcionarios = document.querySelectorAll(".funcionario");
  funcionarios.forEach((funcionario) => {
    if (funcionario.dataset.id == window.id_funcionario) {
      agendaUI.atualizarTituloAgenda(funcionario.dataset.nome);
    }

    funcionario.addEventListener("click", () => {
      agendaUI.atualizarTituloAgenda(funcionario.dataset.nome);
    });
  });
}
