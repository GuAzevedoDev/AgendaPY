import calendar
from datetime import datetime
from repositories import AgendamentoRepository
from utils.excecoes import AgendamentoError

class DiasComAgendamentoService:
  #Marca no calendario quais dias do mes tem agendamento pendente ou todo confirmado
  def executar(self,id_funcionario_logado,mes,ano) -> dict:
    if not id_funcionario_logado or not mes or not ano:
      raise AgendamentoError("Dados incompletos")

    id_funcionario_logado = int(id_funcionario_logado)
    mes = int(mes)
    ano = int(ano)

    primeiro_dia = datetime(ano,mes,1).date()
    ultimo_dia_numero = calendar.monthrange(ano,mes)[1]
    ultimo_dia = datetime(ano,mes,ultimo_dia_numero).date()

    agendamentos = AgendamentoRepository().trazer_agendamentos_do_mes(id_funcionario_logado,primeiro_dia,ultimo_dia)

    dias_nao_confirmados = set()
    dias_confirmados = set()

    for agendamento in agendamentos:
      if agendamento.status == "ocupado":
        dias_nao_confirmados.add(agendamento.data.day)
      elif agendamento.status == "confirmado":
        dias_confirmados.add(agendamento.data.day)

    #Um dia so fica "confirmado" (bolinha verde) se TODOS os agendamentos dele estiverem confirmados
    dias_confirmados -= dias_nao_confirmados

    return {"dias_nao_confirmados":sorted(dias_nao_confirmados),"dias_confirmados":sorted(dias_confirmados)}
