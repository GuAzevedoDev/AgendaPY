import logging
from flask import Flask, jsonify, request, abort, send_from_directory, current_app
from werkzeug.exceptions import HTTPException
from configs import DevelopmentConfig,ProductionConfig
from utils.csrf import csrf
from utils.limite_requisicoes import limiter
from models import db, lm
from flask_migrate import Migrate
from werkzeug.middleware.proxy_fix import ProxyFix

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)

# Rotas que entregam uma pagina HTML — todo o resto responde em JSON.
HTML_ROUTES = {"/", "/clientes/", "/login", "/anamnese/", "/anamnese/responder", "/financeiro/"}


#So essas pastas do front-end sao publicas (as paginas em frontend/pages nao).
PASTAS_ESTATICAS = {"js", "styles", "imgs"}


def registrar_arquivos_estaticos(app, pasta_frontend):
    # Mesmo endpoint "static" do Flask: url_for('static', ...) continua funcionando
    # e o Flask-Limiter continua ignorando esses arquivos.
    def static(filename):
        if filename.split("/", 1)[0] not in PASTAS_ESTATICAS:
            abort(404)
        return send_from_directory(
            pasta_frontend, filename, max_age=current_app.get_send_file_max_age(filename)
        )

    app.add_url_rule("/static/<path:filename>", endpoint="static", view_func=static)


def create_app(config = ProductionConfig):
    if not config.SECRET_KEY:
        raise RuntimeError("SECRET_KEY nao configurada. Defina a variavel de ambiente SECRET_KEY antes de iniciar a aplicacao.")
    if not config.TESTING and not config.SQLALCHEMY_DATABASE_URI:
        raise RuntimeError("DATABASE_URL nao configurada. Defina a variavel de ambiente DATABASE_URL antes de iniciar a aplicacao.")

    # O front-end fica em ../frontend: as paginas HTML em frontend/pages (entregues
    # como arquivo, sem Jinja) e os arquivos publicos (js, styles, imgs) em /static.
    app = Flask(__name__, static_folder=None)
    app.config.from_object(config)
    registrar_arquivos_estaticos(app, config.FRONTEND_FOLDER)
    csrf.init_app(app)
    limiter.init_app(app)

    # O proxy reverso fica na frente do Gunicorn: sem isso, request.remote_addr (usado
    # pelo Flask-Limiter) e request.is_secure sempre veriam o proxy, não o
    # cliente real, e o rate limit ficaria compartilhado entre todo mundo.
    app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1)

    #Inicio o app
    db.init_app(app)
    lm.init_app(app)

    #Sem login a API responde 401 em JSON; o JavaScript manda para a pagina de login
    @lm.unauthorized_handler
    def nao_autenticado():
        return jsonify({"sucesso": False, "mensagem": "Nao autenticado"}), 401

    #Blueprints (importados aqui dentro para evitar import circular com controllers/auth_controller.py, que importa o limiter)
    from controllers import paginas_bp,agendamento_bp,auth_bp,clientes_bp,anamnese_bp,funcionarios_bp
    app.register_blueprint(paginas_bp)
    app.register_blueprint(agendamento_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(clientes_bp)
    app.register_blueprint(anamnese_bp)
    app.register_blueprint(funcionarios_bp)

    #Passo o contexto (necessario)
    Migrate(app, db)

    @app.errorhandler(Exception)
    def handle_unexpected_error(e):
        # Erros HTTP "normais" (404, 405, os que a gente ja levanta com abort)
        # seguem o fluxo padrao do Flask.
        if isinstance(e, HTTPException):
            return e

        app.logger.exception("Erro nao tratado em %s %s", request.method, request.path)

        if request.path in HTML_ROUTES:
            return "Ocorreu um erro interno. Tente novamente em instantes.", 500
        return jsonify({"sucesso": False, "mensagem": "Erro interno do servidor"}), 500

    @app.get("/health")
    @limiter.exempt
    def health():
        return jsonify({"status": "ok"}), 200

    return app
app = create_app()



if __name__ == "__main__":
    app.run()


