// O token CSRF vem do back-end (antes vinha numa <meta> gerada pelo Jinja).
// Top-level await: quem importar este modulo so roda depois que o token chegar.
const resposta = await fetch("/auth/csrf");
const dados = await resposta.json();

export const csrfToken = dados.csrfToken;
