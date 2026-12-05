import { abreModal, fechaModal } from "./ui/modal_ui.js";
import * as calendarioController from "./controllers/calendario_controller.js";
import * as agendaController from "./controllers/agenda_controller.js";
import * as novoAgendamentoController from "./controllers/novo_agendamento_controller.js";
import * as editarAgendamentoController from "./controllers/editar_agendamento_controller.js";
import * as clienteController from "./controllers/cliente_controller.js";
import * as servicoController from "./controllers/servico_controller.js";
import * as funcionarioController from "./controllers/funcionario_controller.js";
import * as anamneseController from "./controllers/anamnese_controller.js";
import * as financeiroController from "./controllers/financeiro_controller.js";
import * as mobileMenu from "./mobile/mobile_menu.js";
import * as mobileAgenda from "./mobile/mobile_agenda.js";
import * as mobileClientes from "./mobile/mobile_clientes.js";
import * as funcionarioApi from "./api/funcionario_api.js";
import * as funcionarioUi from "./ui/funcionario_ui.js";
import * as financeiroUi from "./ui/financeiro_ui.js";
import { iniciarSessao, PAGINA_INICIAL } from "./controllers/sessao_controller.js";

window.abreModal = abreModal;
window.fechaModal = fechaModal;

mobileMenu.iniciarMenuMobile();

// Sem login o iniciarSessao ja manda para a pagina de login
const funcionarioLogado = await iniciarSessao();

if (funcionarioLogado) {
  await iniciarPagina(funcionarioLogado);
}

async function iniciarPagina(funcionarioLogado) {
  if (document.querySelector(".pagina-agenda")) {
    // A lista de profissionais precisa existir antes de ligar os cliques
    const funcionarios = await funcionarioApi.listarFuncionarios();
    funcionarioUi.renderizar_profissionais(funcionarios, document.querySelector(".lista-profissionais"));

    servicoController.iniciarServicos();
    funcionarioController.iniciarFuncionarios();
    calendarioController.iniciarCalendario();
    agendaController.iniciarAgenda();
    novoAgendamentoController.iniciarNovoAgendamento();
    editarAgendamentoController.iniciarEdicaoAgendamento();
    mobileAgenda.iniciarAgendaMobile();
  }

  if (document.querySelector(".pagina-clientes")) {
    clienteController.iniciarClientes();
    mobileClientes.iniciarClientesMobile();
  }

  if (document.querySelector(".pagina-anamnese")) {
    // So a dona (id 1) pode ver a anamnese
    if (funcionarioLogado.id !== 1) {
      window.location.href = PAGINA_INICIAL;
      return;
    }
    anamneseController.iniciarAnamnese();
  }

  if (document.querySelector(".pagina-financeiro")) {
    const funcionarios = await funcionarioApi.listarFuncionariosFinanceiro();
    financeiroUi.renderizarCards(funcionarios, document.querySelector(".financeiro-grid"));

    financeiroController.iniciarFinanceiro();
}
}
