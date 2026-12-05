from repositories import AgendamentoRepository
from utils.excecoes import AgendamentoError
from utils.datas import converter_data, converter_hora

class ExcluirAgendamentoService:
  #Recebe o corpo inteiro da requisicao porque "sem corpo" e "corpo incompleto" tem mensagens diferentes
  def executar(self,dados:dict) -> bool:
    if not dados:
      raise AgendamentoError("Dados inválidos")

    funcionario_id = dados.get("idFuncionario")
    data = dados.get("dataAgendamento")
    hora = dados.get("horaAgendamento")

    # Validação necessária para os campos obrigatórios
    if not funcionario_id or not data or not hora:
      raise AgendamentoError("Dados incompletos para exclusão")

    # Passar data e hora para o tipo correto
    data = converter_data(data)
    hora = converter_hora(hora)

    repo_agendamento = AgendamentoRepository()
    agendamento = repo_agendamento.buscar_por_horario(funcionario_id,data,hora)

    #Caso nao exista agendamento
    if not agendamento:
      raise AgendamentoError("Não existe esse agendamento")

    # Remove os serviços vinculados a esse agendamento primeiro (tabela servicos_agendamentos)
    repo_agendamento.excluir_servicos_vinculados(agendamento.id)

    # Remove o agendamento principal
    repo_agendamento.deletar(agendamento)

    return True
