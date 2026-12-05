from repositories import AgendamentoRepository
from utils.excecoes import AgendamentoError
from utils.datas import converter_data, converter_hora

class ConfirmarPagamentoService:
  def executar(self,valor,forma_pag,funcionario_id,data,hora) -> bool:
    if not valor or not forma_pag or not data or not hora:
      raise AgendamentoError("Preencha todos os campos")

    data = converter_data(data)
    hora = converter_hora(hora)

    valor = valor.replace(",",".")
    status = "confirmado"
    formas_de_pag = ["pix",'debito','dinheiro','credito']
    valor_formatado = float(valor)

    if valor_formatado <= 0:
      raise AgendamentoError("Valor inválido")

    if not forma_pag in formas_de_pag:
      raise AgendamentoError("Forma de pagamento inválida")

    repo_agendamento = AgendamentoRepository()
    agendamento = repo_agendamento.buscar_por_horario(funcionario_id,data,hora)
    repo_agendamento.registrar_pagamento(agendamento,valor_formatado,forma_pag,status)

    return True
