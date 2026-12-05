from flask import Blueprint,jsonify,request
from flask_login import login_required
from utils.excecoes import AgendaPy
from services.cliente_service.listar_clientes_service import ListarClientesService
from services.cliente_service.historico_cliente_service import HistoricoClienteService
from services.cliente_service.pesquisar_clientes_service import PesquisarClientesService
from services.cliente_service.cadastrar_cliente_service import CadastrarClienteService
from services.cliente_service.excluir_cliente_service import ExcluirClienteService

clientes_bp = Blueprint("clientes", __name__,url_prefix="/clientes")

@clientes_bp.get("/mostrar")
@login_required
def mostrar_clientes():
    clientes = ListarClientesService().executar()
    return jsonify(clientes), 200

@clientes_bp.post("/historico")
@login_required
def mostar_historico():
    dados = request.get_json(silent=True) or {}

    try:
        historico = HistoricoClienteService().executar(dados.get("id"))
        return jsonify(historico), 200
    except AgendaPy as e:
        return jsonify({"sucesso": False, "mensagem": str(e)}), 400

@clientes_bp.post("/pesquisar")
@login_required
def pesquisar_clientes():
    dados = request.get_json(silent=True) or {}
    clientes = PesquisarClientesService().executar(dados.get("termo", ""))
    return jsonify(clientes), 200

@clientes_bp.post("/cadastrar")
@login_required
def cadastrar_cliente():
    dados = request.get_json(silent=True) or {}

    try:
        cliente = CadastrarClienteService().executar(dados.get("nome", ""), dados.get("numero", ""))
        return jsonify({"sucesso": True, "cliente": cliente}), 201
    except AgendaPy as e:
        return jsonify({"sucesso": False, "mensagem": str(e)}), 400

@clientes_bp.post("/excluir")
@login_required
def excluir_cliente():
    dados = request.get_json(silent=True) or {}

    try:
        ExcluirClienteService().executar(dados.get("id"))
        return jsonify({"sucesso": True, "mensagem": "Cliente excluido com sucesso"}), 200
    except AgendaPy as e:
        return jsonify({"sucesso": False, "mensagem": str(e)}), 400
