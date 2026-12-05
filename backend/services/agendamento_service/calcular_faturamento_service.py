import calendar
from datetime import datetime
from repositories import AgendamentoRepository
from utils.excecoes import AgendamentoError

class CalcularFaturamentoService:
  #Faturamento do mes de um profissional e quanto fica para o estudio/profissional
  def executar(self,id_funcionario,mes,ano) -> dict:
    if not id_funcionario or not mes or not ano:
      raise AgendamentoError("Dados incompletos")

    id_funcionario = int(id_funcionario)
    mes = int(mes)
    ano = int(ano)

    repo_agendamento = AgendamentoRepository()
    primeiro_dia = datetime(ano,mes,1).date()
    ultimo_dia_numero = calendar.monthrange(ano,mes)[1]
    ultimo_dia = datetime(ano,mes,ultimo_dia_numero).date()

    valor_total = repo_agendamento.somar_valor_pago_do_mes(id_funcionario,primeiro_dia,ultimo_dia)
    valor_total_pagar = 0
    valor_total_liquido = valor_total

    if id_funcionario == 4:
      valor_total_pagar = valor_total * 0.20
      valor_total_liquido = valor_total - valor_total_pagar

    elif id_funcionario == 3:
      valor_quimica = repo_agendamento.somar_valor_pago_por_servicos(id_funcionario,primeiro_dia,ultimo_dia,[17,16,21,19])

      valor_nao_quimica = valor_total - valor_quimica

      valor_total_pagar = (valor_quimica * 0.60) + (valor_nao_quimica * 0.50)

      valor_total_liquido = valor_total - valor_total_pagar
    return {"valor_total":valor_total,"valor_total_receber":valor_total_liquido,"valor_total_pagar":valor_total_pagar}
