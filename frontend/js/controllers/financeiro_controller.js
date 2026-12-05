import * as financeiroApi from "../api/financeiro_api.js";
import * as financeiroUi from "../ui/financeiro_ui.js";

const meses = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

const hoje = new Date();
let mesSelecionado = hoje.getMonth() + 1;
let anoSelecionado = hoje.getFullYear();

export function iniciarFinanceiro() {
  const btnAtualizar = document.querySelector(".btn-atualizar-financeiro");
  const anterior = document.querySelector(".mes-anterior");
  const seguinte = document.querySelector(".mes-seguinte");

  if (anterior) anterior.addEventListener("click", () => mudarMes(-1, btnAtualizar));
  if (seguinte) seguinte.addEventListener("click", () => mudarMes(1, btnAtualizar));
  if (btnAtualizar) btnAtualizar.addEventListener("click", () => buscarValores(btnAtualizar));

  atualizarTextoMes();
  buscarValores(btnAtualizar);
}

// "‹ Dezembro 2026 ›"
function mudarMes(passo, btnAtualizar) {
  mesSelecionado += passo;
  if (mesSelecionado < 1) {
    mesSelecionado = 12;
    anoSelecionado -= 1;
  } else if (mesSelecionado > 12) {
    mesSelecionado = 1;
    anoSelecionado += 1;
  }
  atualizarTextoMes();
  buscarValores(btnAtualizar);
}

function atualizarTextoMes() {
  const texto = document.querySelector(".financeiro-mes-texto");
  if (texto) texto.textContent = `${meses[mesSelecionado - 1]} ${anoSelecionado}`;
}

async function buscarValores(botaoAtualizar) {
  const cards = document.querySelectorAll(".funcionario-financeiro-card");
  const totais = {
    total: document.querySelector(".financeiro-total-valor"),
    pagar: document.querySelector(".financeiro-total-pagar"),
    receber: document.querySelector(".financeiro-total-receber"),
  };

  financeiroUi.marcarBotaoCarregando(botaoAtualizar, true);
  cards.forEach((card) => financeiroUi.marcarCarregando(card));

  // Os totais de cima sao a soma das linhas de cada profissional
  const soma = { total: 0, pagar: 0, receber: 0 };
  let algumaFalha = false;
  const mes = mesSelecionado;
  const ano = anoSelecionado;

  await Promise.all(
    Array.from(cards).map(async (card) => {
      try {
        const dados = await financeiroApi.buscarValorFuncionario(card.dataset.id, mes, ano);

        if (dados && dados.sucesso) {
          const valores = {
            valorTotal: Number(dados.valorTotal) || 0,
            valorPagar: Number(dados.valorPagar) || 0,
            valorReceber: Number(dados.valorReceber) || 0,
          };
          soma.total += valores.valorTotal;
          soma.pagar += valores.valorPagar;
          soma.receber += valores.valorReceber;
          financeiroUi.mostrarValor(card, valores);
        } else {
          algumaFalha = true;
          financeiroUi.mostrarErro(card);
        }
      } catch (err) {
        console.error("Erro ao buscar valor do funcionario:", err);
        algumaFalha = true;
        financeiroUi.mostrarErro(card);
      }
    }),
  );

  // Se o usuario ja trocou de mes, ignora este resultado (a busca nova cuida da tela)
  if (mes !== mesSelecionado || ano !== anoSelecionado) return;

  financeiroUi.marcarBotaoCarregando(botaoAtualizar, false);

  if (algumaFalha) {
    Object.values(totais).forEach((el) => financeiroUi.limparTotal(el));
  } else {
    financeiroUi.atualizarTotal(totais.total, soma.total);
    financeiroUi.atualizarTotal(totais.pagar, soma.pagar);
    financeiroUi.atualizarTotal(totais.receber, soma.receber);
  }
}
