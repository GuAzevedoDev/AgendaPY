import * as authApi from "./api/auth_api.js";
import { PAGINA_INICIAL } from "./controllers/sessao_controller.js";

const form = document.querySelector("#formLogin");
const campos = [form.nomeUsuario, form.senhaUsuario];
const alerta = document.querySelector(".login-alerta");
const alertaTexto = document.querySelector(".login-alerta-texto");
const botao = document.querySelector("#btnEnvio");
const botaoTexto = document.querySelector(".login-botao-texto");
const botaoVerSenha = document.querySelector(".login-ver-senha");

// Mostrar / esconder a senha
botaoVerSenha.addEventListener("click", () => {
  const mostrando = form.senhaUsuario.type === "text";
  form.senhaUsuario.type = mostrando ? "password" : "text";
  botaoVerSenha.setAttribute("aria-pressed", String(!mostrando));
  botaoVerSenha.setAttribute("aria-label", mostrando ? "Mostrar senha" : "Esconder senha");
});

function mostrarErro(mensagem) {
  alertaTexto.textContent = mensagem;
  alerta.hidden = false;
  campos.forEach((campo) => campo.setAttribute("aria-invalid", "true"));
}

function limparErro() {
  alerta.hidden = true;
  campos.forEach((campo) => campo.removeAttribute("aria-invalid"));
}

function carregando(ativo) {
  botao.disabled = ativo;
  botao.classList.toggle("carregando", ativo);
  botaoTexto.textContent = ativo ? "Entrando..." : "Entrar";
}

// Ao digitar de novo, o aviso some
campos.forEach((campo) => campo.addEventListener("input", limparErro));

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  limparErro();
  carregando(true);

  try {
    const dados = await authApi.entrar(form.nomeUsuario.value, form.senhaUsuario.value);

    // Deu certo: vai para a agenda. Se nao, mostra a mensagem que veio do back-end
    if (dados.sucesso) {
      window.location.href = PAGINA_INICIAL;
      return;
    }
    mostrarErro(traduzirMensagem(dados.mensagem));
  } catch (err) {
    console.error("Erro ao fazer login:", err);
    mostrarErro("Não foi possível conectar. Verifique sua internet e tente novamente.");
  }

  carregando(false);
});

// Textos mais claros para as mensagens que o back-end devolve
function traduzirMensagem(mensagem) {
  const mensagens = {
    "Preencha todos os campos": "Informe seu usuário e sua senha para continuar.",
    "Credenciais invalidas": "Usuário ou senha incorretos. Confira os dados e tente novamente.",
  };
  return mensagens[mensagem] || mensagem || "Não foi possível entrar. Tente novamente.";
}
