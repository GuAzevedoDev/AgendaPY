from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager

db = SQLAlchemy()

lm = LoginManager()

from .clientes import Clientes
from .agendamentos import Agendamentos
from .funcionarios import Funcionarios
from .servicos import Servicos
from .servicos_agendamentos import ServicosAgendamentos
from .anamnese import Anamnese

#O Flask-Login guarda so o id na sessao; a cada requisicao ele chama esta funcao
#para carregar o funcionario logado (current_user)
@lm.user_loader
def user_loader(id: str) -> Funcionarios | None:
  if not id.isdecimal():
    return None
  return Funcionarios.buscar_por_id(int(id))


__all__ = ['lm','db','Clientes','Agendamentos','Funcionarios','Servicos','ServicosAgendamentos','Anamnese']

