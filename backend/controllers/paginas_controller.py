from flask import Blueprint, current_app, send_from_directory

#So entrega os arquivos HTML do front-end. Quem decide se o usuario pode ver a
#pagina e o JavaScript (ele consulta /auth/sessao e redireciona se precisar);
#os dados continuam protegidos nas rotas da API.
paginas_bp = Blueprint("paginas", __name__)


def entregar_pagina(arquivo:str):
    return send_from_directory(current_app.config["PAGINAS_FOLDER"], arquivo)


@paginas_bp.get("/")
def home():
    return entregar_pagina("home.html")

@paginas_bp.get("/login")
def login():
    return entregar_pagina("login.html")

@paginas_bp.get("/clientes/")
def clientes():
    return entregar_pagina("clientes.html")

@paginas_bp.get("/financeiro/")
def financeiro():
    return entregar_pagina("financeiro.html")

@paginas_bp.get("/anamnese/")
def anamnese():
    return entregar_pagina("anamnese.html")

@paginas_bp.get("/anamnese/responder")
def anamnese_responder():
    return entregar_pagina("anamnese_form.html")
