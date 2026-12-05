from flask import Blueprint, jsonify, request, session
from flask_login import login_user, logout_user, login_required, current_user
from flask_wtf.csrf import generate_csrf
from utils.excecoes import AgendaPy
from utils.limite_requisicoes import limiter
from services.funcionario_service.entrar_funcionario_service import EntrarFuncionarioService

auth_bp = Blueprint("auth",__name__,url_prefix="/auth")


#Token CSRF para o JavaScript mandar no header X-CSRFToken
@auth_bp.get("/csrf")
def csrf_token():
    return jsonify({"csrfToken": generate_csrf()}), 200


@auth_bp.post("/login")
@limiter.limit("10 per minute")
def login():
    dados = request.get_json(silent=True) or {}

    try:
        funcionario = EntrarFuncionarioService().executar(
            dados.get("nomeUsuario", ""),
            dados.get("senhaUsuario", ""),
        )
    except AgendaPy as e:
        return jsonify({"sucesso": False, "mensagem": str(e)}), 400

    session.permanent = True  # ativa o PERMANENT_SESSION_LIFETIME (expira em 30min de inatividade)
    login_user(funcionario)
    return jsonify({"sucesso": True}), 200


@auth_bp.post("/logout")
@login_required
def logout():
    logout_user()
    return jsonify({"sucesso": True}), 200


#Diz ao front se tem alguem logado e quem e (cabecalho e permissao das paginas)
@auth_bp.get("/me")
def me():
    if current_user.is_authenticated:
        return jsonify({"auth": True, "funcionario": current_user.to_dict()}), 200

    return jsonify({"auth": False, "funcionario": None}), 200
