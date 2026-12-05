from repositories import AgendamentoRepository
from utils.datas import gerar_horarios, converter_data

class MontarGradeDoDiaService:
  #Monta a grade do dia (06:00 as 23:00, de 15 em 15 min) com os horarios livres e ocupados
  def executar(self,id_funcionario_logado:int, data:str) -> list:
    ocupados = []
    tudoHorarios = []
    horarios = gerar_horarios()
    data = converter_data(data)
    horarios_dia = AgendamentoRepository().listar_do_dia(data,id_funcionario_logado)

    for horario in horarios:
        encontrado = False

        for agendamento in horarios_dia:
            hora = agendamento.horario
            cliente = agendamento.cliente.nome
            numero_cliente = agendamento.cliente.numero
            servicos_agendamentos = agendamento.servicos_agendamentos
            servico_total = []
            for servico_agendamento in servicos_agendamentos:
              servico_total.append(servico_agendamento.servico.nome)
            status = agendamento.status
            valor_pago = agendamento.valor_pago
            forma_pagamento = agendamento.forma_pagamento
            observacao = agendamento.observacao

            if horario == hora:
                tudoHorarios.append({"id":agendamento.id,"hora":horario.strftime("%H:%M"),"status":"Ocupado","cliente":cliente,"numeroCliente":numero_cliente,"servico":servico_total,"status":status,"valorPago":valor_pago,"formaPagamento":forma_pagamento,"observacao":observacao})
                encontrado = True
                ocupados.append(agendamento)
                break

        if not encontrado:
            tudoHorarios.append({"hora":horario.strftime("%H:%M"),"status":"Livre"})
    return tudoHorarios
