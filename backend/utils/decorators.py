from functools import wraps
from flask import jsonify
from flask_login import current_user

#Libera a rota so para os funcionarios com esses ids (ex.: anamnese so para a dona, id 1).
#Use sempre depois do @login_required do flask_login.
def funcionario_required(*ids_permitidos):
    def decorator(f):
        @wraps(f)
        def wrapper(*args, **kwargs):
            if current_user.id not in ids_permitidos:
                return jsonify({"sucesso": False, "mensagem": "Acesso nao autorizado"}), 403
            return f(*args, **kwargs)
        return wrapper
    return decorator
