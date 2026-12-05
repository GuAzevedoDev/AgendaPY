from repositories import ClienteRepository
from utils.excecoes import ClienteError

class HistoricoClienteService:
  def executar(self,cliente_id) -> list:
    if not cliente_id:
      raise ClienteError("Cliente nao informado")

    cliente_id = int(cliente_id)
    dados_cliente = ClienteRepository().buscar_por_id(cliente_id)
    if not dados_cliente:
      raise ClienteError("Cliente nao encontrado")
    todos_agendamentos = []

    cliente_nome = dados_cliente.nome
    cliente_numero = dados_cliente.numero

    agendamentos = sorted(
      dados_cliente.agendamentos,
      key=lambda agendamento: (agendamento.data, agendamento.horario),
      reverse=True,
    )
    for agendamento in agendamentos:
      servicos_totais = []
      data_formatada = agendamento.data.strftime("%d/%m/%Y")
      agendamento_horario = str(agendamento.horario)
      agendamento_profissional = agendamento.funcionario.nome

      for servico in agendamento.servicos_agendamentos:
        servicos_totais.append(servico.servico.nome)

      dados_agendamento = {
        "cliente_nome": cliente_nome,
        "cliente_numero": cliente_numero,
        "agendamento_data": data_formatada,
        "agendamento_horario": agendamento_horario,
        "agendamento_profissional": agendamento_profissional,
        "servicos": servicos_totais,
      }

      todos_agendamentos.append(dados_agendamento)
    return todos_agendamentos
