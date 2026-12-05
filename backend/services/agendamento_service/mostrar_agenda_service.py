from utils.excecoes import AgendamentoError
from .montar_grade_do_dia_service import MontarGradeDoDiaService

class MostrarAgendaService:
  #Agenda do dia exibida no calendario
  def executar(self,id_funcionario_logado:int, data:str) -> list:
    if not data or not id_funcionario_logado:
      raise AgendamentoError("Dados incompletos")

    return MontarGradeDoDiaService().executar(id_funcionario_logado,data)
