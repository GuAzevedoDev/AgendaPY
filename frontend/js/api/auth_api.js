import { csrfToken } from "../utils/csrf.js";

export async function entrar(nomeUsuario, senhaUsuario) {
  const resposta = await fetch("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CSRFToken": csrfToken },
    body: JSON.stringify({ nomeUsuario, senhaUsuario }),
  });
  return await resposta.json();
}

export async function sair() {
  const resposta = await fetch("/auth/logout", {
    method: "POST",
    headers: { "X-CSRFToken": csrfToken },
  });
  return await resposta.json();
}

export async function usuarioLogado() {
  const resposta = await fetch("/auth/me");
  return await resposta.json();
}
