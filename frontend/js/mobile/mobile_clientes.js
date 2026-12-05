import * as dom from "../ui/dom.js";

// No celular, o historico da cliente abre como painel de baixo para cima
export function iniciarClientesMobile() {
  if (!window.matchMedia("(max-width: 900px)").matches) return;

  const painel = document.querySelector(".cliente-detalhes-secao");
  const overlay = document.querySelector(".overlay-cliente");
  const botaoVoltar = document.querySelector(".btn-voltar-cliente");
  if (!painel || !dom.clientesLista) return;

  const abrir = () => {
    painel.classList.add("painel-aberto");
    if (overlay) overlay.classList.add("ativo");
    document.documentElement.classList.add("scroll-bloqueado");
  };
  const fechar = () => {
    painel.classList.remove("painel-aberto");
    if (overlay) overlay.classList.remove("ativo");
    document.documentElement.classList.remove("scroll-bloqueado");
  };

  dom.clientesLista.addEventListener("click", (evento) => {
    if (evento.target.closest(".cliente-item")) abrir();
  });

  if (botaoVoltar) botaoVoltar.addEventListener("click", fechar);
  if (overlay) overlay.addEventListener("click", fechar);
}
