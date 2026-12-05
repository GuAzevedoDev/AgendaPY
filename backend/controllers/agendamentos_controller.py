from flask import Blueprint,jsonify,request
from flask_login import login_required
from utils.excecoes import AgendaPy
from services.agendamento_service.marcar_horario_service import MarcarHorarioService
from services.agendamento_service.mostrar_agenda_service import MostrarAgendaService
from services.agendamento_service.dias_com_agendamento_service import DiasComAgendamentoService
from services.agendamento_service.calcular_faturamento_service import CalcularFaturamentoService
from services.agendamento_service.confirmar_pagamento_service import ConfirmarPagamentoService
from services.agendamento_service.excluir_agendamento_service import ExcluirAgendamentoService
from services.agendamento_service.atualizar_agendamento_service import AtualizarAgendamentoService
from services.cliente_service.buscar_nome_cliente_service import BuscarNomeClienteService
from services.servico_service.buscar_servico_service import BuscarServicoService

agendamento_bp = Blueprint('agendamento',__name__,url_prefix="/agendar")

@agendamento_bp.post('/')
@login_required     #Verifica se existe um funcionario logado
def agendar():
    #Pego do JS
    dados = request.get_json(silent=True) or {}

    try:
        MarcarHorarioService().executar(
            dados.get("idFuncionario"),
            dados.get("nomeCliente"),
            dados.get("numeroCliente"),
            dados.get("horaAgendamento"),
            dados.get("dataAgendamento"),
            dados.get("nomesServicos"),
            dados.get("observacao"),
        )
        return jsonify({"sucesso": True}),201
    except AgendaPy as e:
        return jsonify({"sucesso": False, "mensagem": str(e)}),400


@agendamento_bp.post('/buscaNome')
@login_required
def buscarNome():
    dados = request.get_json(silent=True) or {}
    nomesEncontrados = BuscarNomeClienteService().executar(dados.get('nomeCliente', ''))
    return jsonify(nomesEncontrados), 200


@agendamento_bp.post("/calendario")
@login_required     #Verifica se existe um funcionario logado
def calendario():
    #Pego os dados do js
    dados = request.get_json(silent=True) or {}

    try:
        horarios = MostrarAgendaService().executar(dados.get('idFuncionario'),dados.get('data'))
        return jsonify({"sucesso": True, "mensagem": horarios}),200
    except AgendaPy as e:
        return jsonify({"sucesso": False, "mensagem": str(e)}),400


@agendamento_bp.post("/diasComAgendamento")
@login_required
def dias_com_agendamento():
    dados = request.get_json(silent=True) or {}

    try:
        resultado = DiasComAgendamentoService().executar(dados.get("idFuncionario"), dados.get("mes"), dados.get("ano"))
        return jsonify({
            "sucesso": True,
            "diasConfirmados": resultado["dias_confirmados"],
            "diasNaoConfirmados": resultado["dias_nao_confirmados"],
            }), 200
    except AgendaPy as e:
        return jsonify({"sucesso": False, "mensagem": str(e)}), 400


@agendamento_bp.post("/valorAgendamento")
@login_required
def valor_agendamento():
    dados = request.get_json(silent=True) or {}

    try:
        resultado = CalcularFaturamentoService().executar(dados.get("idFuncionario"), dados.get("mes"), dados.get("ano"))
        return jsonify({
            "sucesso": True,
            "valorTotal": resultado["valor_total"],
            "valorPagar": resultado["valor_total_pagar"],
            "valorReceber": resultado["valor_total_receber"],
            }), 200
    except AgendaPy as e:
        return jsonify({"sucesso": False, "mensagem": str(e)}), 400


@agendamento_bp.post('/buscaServico')
@login_required
def buscarServico():
    dados = request.get_json(silent=True) or {}
    servicos_encontrados = BuscarServicoService().executar(dados.get('nomeServico', ''))
    return jsonify(servicos_encontrados), 200


@agendamento_bp.post('/atualizarPg')
@login_required
def atualizarPg():
    #Pego do JS
    dados = request.get_json(silent=True) or {}

    try:
        ConfirmarPagamentoService().executar(
            dados.get("valorAgendamento"),
            dados.get("formaPagamento"),
            dados.get("idFuncionario"),
            dados.get("dataAgendamento"),
            dados.get("horaAgendamento"),
        )
        return jsonify({"sucesso": True}),200
    except AgendaPy as e:
        return jsonify({"sucesso": False, "mensagem": str(e)}),400


@agendamento_bp.post('/excluirHorario')
@login_required
def excluirHorario():
    # Pega os dados enviados pelo JavaScript (fetch)
    dados = request.get_json(silent=True)

    try:
        ExcluirAgendamentoService().executar(dados)
        return jsonify({"mensagem": "Horário excluído com sucesso", "sucesso": True}),200
    except AgendaPy as e:
        return jsonify({"mensagem": str(e), "sucesso": False}),400


#Atualiza o agendamento: o JSON traz so os campos que mudaram na tela
#(o repository confere com o banco e grava so o que for diferente)
@agendamento_bp.put('/<int:agendamento_id>')
@login_required
def atualizar_agendamento(agendamento_id):
    dados = request.get_json(silent=True) or {}

    try:
        alterados = AtualizarAgendamentoService().executar(agendamento_id, dados)
        return jsonify({"sucesso": True, "alterados": alterados}), 200
    except AgendaPy as e:
        return jsonify({"sucesso": False, "mensagem": str(e)}), 400
