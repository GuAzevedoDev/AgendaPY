from flask import Blueprint, jsonify, request
from flask_login import login_required
from utils.decorators import funcionario_required
from utils.excecoes import AgendaPy
from services.anamnese_service.enviar_ficha_service import EnviarFichaService
from services.anamnese_service.listar_fichas_service import ListarFichasService
from services.anamnese_service.obter_ficha_service import ObterFichaService
from services.anamnese_service.atualizar_ficha_service import AtualizarFichaService
from services.anamnese_service.excluir_ficha_service import ExcluirFichaService

anamnese_bp = Blueprint("anamnese", __name__, url_prefix="/anamnese")


# --- Rotas publicas: o cliente preenche sem precisar logar ---

@anamnese_bp.post("/enviar")
def enviar_ficha():
    dados = request.get_json(silent=True) or {}

    try:
        EnviarFichaService().executar(dados.get("nome", ""), dados.get("numero", ""), dados.get("respostas"))
        return jsonify({"sucesso": True}), 201
    except AgendaPy as e:
        return jsonify({"sucesso": False, "mensagem": str(e)}), 400


# --- Rotas protegidas: uso da equipe ---

@anamnese_bp.get("/mostrar")
@login_required
@funcionario_required(1)
def mostrar_fichas():
    fichas = ListarFichasService().executar()
    return jsonify(fichas), 200

@anamnese_bp.post("/detalhes")
@login_required
@funcionario_required(1)
def detalhes_ficha():
    dados = request.get_json(silent=True) or {}

    try:
        ficha = ObterFichaService().executar(dados.get("id"))
        return jsonify(ficha), 200
    except AgendaPy as e:
        return jsonify({"sucesso": False, "mensagem": str(e)}), 400

@anamnese_bp.post("/atualizar")
@login_required
@funcionario_required(1)
def atualizar_ficha():
    dados = request.get_json(silent=True) or {}

    try:
        AtualizarFichaService().executar(dados.get("id"), dados.get("respostas"))
        return jsonify({"sucesso": True}), 200
    except AgendaPy as e:
        return jsonify({"sucesso": False, "mensagem": str(e)}), 400

@anamnese_bp.post("/excluir")
@login_required
@funcionario_required(1)
def excluir_ficha():
    dados = request.get_json(silent=True) or {}

    try:
        ExcluirFichaService().executar(dados.get("id"))
        return jsonify({"sucesso": True}), 200
    except AgendaPy as e:
        return jsonify({"sucesso": False, "mensagem": str(e)}), 400
