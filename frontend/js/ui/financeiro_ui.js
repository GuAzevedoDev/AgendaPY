export function formatarValor(valor) {
  const numero = Number(valor) || 0;
  return numero.toLocaleString("pt-br", { style: "currency", currency: "BRL" });
}

export function marcarCarregando(card) {
  card.classList.remove("erro");
  card.classList.add("carregando");
  definirValoresCard(card, "…", "…", "…");
}

export function mostrarValor(card, valores) {
  card.classList.remove("carregando", "erro");
  definirValoresCard(
    card,
    formatarValor(valores.valorTotal),
    formatarValor(valores.valorPagar),
    formatarValor(valores.valorReceber),
  );
}

export function mostrarErro(card) {
  card.classList.remove("carregando");
  card.classList.add("erro");
  definirValoresCard(card, "Erro", "Erro", "Erro");
}

function definirValoresCard(card, total, pagar, receber) {
  const elTotal = card.querySelector(".funcionario-financeiro-valor-total");
  const elPagar = card.querySelector(".funcionario-financeiro-valor-pagar");
  const elReceber = card.querySelector(".funcionario-financeiro-valor-receber");

  if (elTotal) elTotal.textContent = total;
  if (elPagar) elPagar.textContent = pagar;
  if (elReceber) elReceber.textContent = receber;
}

export function atualizarTotal(elTotal, total) {
  if (!elTotal) return;
  elTotal.textContent = formatarValor(total);
}

export function limparTotal(elTotal) {
  if (!elTotal) return;
  elTotal.textContent = "--";
}

export function marcarBotaoCarregando(botao, carregando) {
  if (!botao) return;
  botao.disabled = carregando;
  botao.classList.toggle("carregando", carregando);
}

// Monta um card por profissional (antes era um {% for %} no Jinja)
export function renderizarCards(funcionarios, grid) {
  grid.innerHTML = "";

  if (!funcionarios.length) {
    const vazio = document.createElement("p");
    vazio.className = "financeiro-vazio";
    vazio.textContent = "Nenhum funcionário cadastrado.";
    grid.appendChild(vazio);
    return;
  }

  funcionarios.forEach((funcionario) => {
    const card = document.createElement("div");
    card.className = "funcionario-financeiro-card";
    card.dataset.id = funcionario.id;
    card.innerHTML = `
      <div class="funcionario-financeiro-header">
        <div class="cliente-inicial"></div>
        <div class="funcionario-financeiro-info">
          <h3></h3>
          <span></span>
        </div>
      </div>
      <div class="funcionario-financeiro-valores">
        <div class="funcionario-financeiro-valor-wrapper">
          <span class="funcionario-financeiro-valor-label">Faturado</span>
          <span class="funcionario-financeiro-valor-total">…</span>
        </div>
        <div class="funcionario-financeiro-valor-wrapper">
          <span class="funcionario-financeiro-valor-label">A repassar</span>
          <span class="funcionario-financeiro-valor-pagar">…</span>
        </div>
        <div class="funcionario-financeiro-valor-wrapper">
          <span class="funcionario-financeiro-valor-label">Pós taxas</span>
          <span class="funcionario-financeiro-valor-receber">…</span>
        </div>
      </div>`;
    card.querySelector(".cliente-inicial").textContent = (funcionario.nome[0] || "").toUpperCase();
    card.querySelector(".funcionario-financeiro-info h3").textContent = funcionario.nome;
    card.querySelector(".funcionario-financeiro-info span").textContent = funcionario.funcao;
    grid.appendChild(card);
  });
}
