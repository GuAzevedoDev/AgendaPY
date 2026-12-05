import * as authApi from "../api/auth_api.js";

export const PAGINA_LOGIN = "/login";
export const PAGINA_INICIAL = "/";

// Pergunta ao back-end quem esta logado. Sem login, manda para a pagina de login.
// Com login, preenche o cabecalho e devolve o funcionario.
export async function iniciarSessao() {
  const dados = await authApi.usuarioLogado();

  if (!dados.auth) {
    window.location.href = PAGINA_LOGIN;
    return null;
  }

  const funcionario = dados.funcionario;
  window.id_funcionario = funcionario.id;

  preencherCabecalho(funcionario);
  ativarLogout();

  return funcionario;
}

function preencherCabecalho(funcionario) {
  const nome = document.querySelector(".usuario-nome");
  const cargo = document.querySelector(".usuario-cargo");
  if (nome) nome.textContent = funcionario.nome;
  if (cargo) cargo.textContent = funcionario.cargo;

  // A anamnese so aparece no menu para a dona (id 1)
  const menuAnamnese = document.querySelector(".menu-anamnese");
  if (menuAnamnese && funcionario.id === 1) {
    menuAnamnese.style.display = "";
  }
}

function ativarLogout() {
  const botaoSair = document.querySelector(".btn-logout");
  if (!botaoSair) return;

  botaoSair.addEventListener("click", async (evento) => {
    evento.preventDefault();
    try {
      await authApi.sair();
    } finally {
      window.location.href = PAGINA_LOGIN;
    }
  });
}
