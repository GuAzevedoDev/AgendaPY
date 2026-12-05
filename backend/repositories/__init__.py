#Repositories sao a unica camada que fala com o banco (query, session, commit).
#Os services chamam os repositories e nunca usam as models/SQLAlchemy direto.
from .agendamento_repository import AgendamentoRepository
from .anamnese_repository import AnamneseRepository
from .cliente_repository import ClienteRepository
from .funcionario_repository import FuncionarioRepository
from .servico_repository import ServicoRepository

__all__ = ["AgendamentoRepository","AnamneseRepository","ClienteRepository","FuncionarioRepository","ServicoRepository"]
