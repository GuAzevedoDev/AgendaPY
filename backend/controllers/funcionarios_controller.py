from flask import Blueprint, jsonify
from flask_login import login_required, current_user
from services.funcionario_service.listar_funcionarios_service import ListarFuncionariosService
from services.funcionario_service.listar_funcionarios_financeiro_service import ListarFuncionariosFinanceiroService

funcionarios_bp = Blueprint("funcionarios",__name__,url_prefix="/funcionarios")


#Lista de profissionais da agenda
@funcionarios_bp.get("/")
@login_required
def listar():
    funcionarios = ListarFuncionariosService().executar()
    return jsonify(funcionarios), 200


#Profissionais que o funcionario logado pode ver no financeiro
@funcionarios_bp.get("/financeiro")
@login_required
def listar_financeiro():
    funcionarios = ListarFuncionariosFinanceiroService().executar(current_user.id)
    return jsonify(funcionarios), 200
