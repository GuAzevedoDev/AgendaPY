import * as agendaApi from "../api/agenda_api.js";

// A busca de servicos fica em ui/busca_ui.js; aqui so o envio do novo agendamento
export function iniciarServicos() {
  configurarBotaoAgendar();
}

function configurarBotaoAgendar() {
  const botaoAgendar = document.querySelector("#btnAgendar");
  if (!botaoAgendar) return;

  const inputNome = document.querySelector(".nomeCliente");
  const inputNumero = document.querySelector(".numeroCliente");
  const inputHora = document.querySelector(".horaCliente");
  const inputData = document.querySelector(".dataCliente");
  const areaObservacao = document.querySelector(".observacaoAgendamento");
  const form = document.querySelector("#formAgendamento");

  botaoAgendar.addEventListener("click", async function agendamento(event) {
    event.preventDefault();
    
    const avisoModal = document.querySelector(".modal-agendamento .aviso-modal");
    if (avisoModal) avisoModal.innerHTML = "";

    if (form && !form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const servicosAtivos = document.querySelectorAll(".modal-agendamento .servico-lista-ativo");
    const nomeDosServicos = [];
    servicosAtivos.forEach((servicoSelecionado) => {
      nomeDosServicos.push(servicoSelecionado.dataset.servicoselecionado);
    });

    if (!inputHora.value || !inputData.value) {
      if (avisoModal) {
        avisoModal.innerHTML = "Escolha um horário livre para agendar";
      }
      return;
    }

    if (nomeDosServicos.length === 0) {
      if (avisoModal) {
        avisoModal.innerHTML = "Selecione pelo menos um serviço para agendar";
      }
      return;
    }

    try {
      const dados = await agendaApi.agendarHorario(
        window.id_funcionario,
        nomeDosServicos,
        inputNome.value,
        inputNumero.value,
        inputHora.value,
        inputData.value,
        areaObservacao.value
      );

      if (dados["sucesso"] === true) {
        window.location.reload();
      } else if (avisoModal && dados["mensagem"]) {
        avisoModal.innerHTML = dados["mensagem"];
      }
    } catch (err) {
      console.error("Erro ao realizar agendamento:", err);
    }
  });
}
