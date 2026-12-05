import * as authApi from "./api/auth_api.js";
import { PAGINA_INICIAL } from "./controllers/sessao_controller.js";

const form = document.querySelector("#formLogin");
const aviso = document.querySelector(".aviso-flash-login");

function mostrarSenha(){
  let senha = document.querySelector("#senha")
  if (senha.type === 'text'){
    senha.type = 'password'
  }
  else{
    senha.type = 'text'
  }
}
window.mostrarSenha = mostrarSenha;

function mostrarAviso(mensagem) {
  aviso.textContent = mensagem;
  aviso.style.display = "";
}

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  try {
    const dados = await authApi.entrar(form.nomeUsuario.value, form.senhaUsuario.value);

    // Deu certo: vai para a agenda. Se nao, mostra a mensagem que veio do back-end
    if (dados.sucesso) {
      window.location.href = PAGINA_INICIAL;
    } else {
      mostrarAviso(dados.mensagem || "Nao foi possivel entrar");
    }
  } catch (err) {
    console.error("Erro ao fazer login:", err);
    mostrarAviso("Nao foi possivel entrar. Tente novamente.");
  }
});
