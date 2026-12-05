export function desmarcar_funcionarios(funcionarios) {
  funcionarios.forEach((funcionario) => {
    funcionario.classList.remove("ativo");
  });
}

export function marcar_funcionario_ativo(funcionario) {
  if (window.id_funcionario == funcionario.dataset.id) {
    funcionario.classList.add("ativo");
  }
}

// Monta a lista "Selecione o profissional" da agenda
export function renderizar_profissionais(funcionarios, lista) {
  lista.innerHTML = "";

  funcionarios.forEach((funcionario) => {
    const item = document.createElement("li");
    item.className = "funcionario";
    item.dataset.id = funcionario.id;
    item.dataset.nome = funcionario.nome;
    item.innerHTML = `
      <div>
        <img src="/static/imgs/user.png" alt="Usuário">
      </div>
      <div class="profissionais-texto">
        <h3></h3>
        <span></span>
      </div>`;
    item.querySelector("h3").textContent = funcionario.nome;
    item.querySelector("span").textContent = funcionario.funcao;
    lista.appendChild(item);
  });
}
