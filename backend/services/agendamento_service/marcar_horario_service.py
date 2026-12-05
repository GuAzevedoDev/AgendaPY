from datetime import datetime
from repositories import AgendamentoRepository
from utils.excecoes import AgendamentoError
from services.cliente_service.buscar_ou_cadastrar_cliente_service import BuscarOuCadastrarClienteService
from services.servico_service.selecionar_servicos_service import SelecionarServicosService
from .selecionar_horario_service import SelecionarHorarioService

class MarcarHorarioService:
  def executar(self,id_funcionario_logado:int,nome:str,num:str,hora:str,data:str,nomesServicos:str,observacao:str) -> bool:
    #Validacao do formulario de agendamento
    if not nome or not nomesServicos or not data or not hora:
      raise AgendamentoError("Preencha todos os campos")

    #Selecionar data
    data = self._selecionar_data(data)

    #Selecionar horario
    horario_escolhido = SelecionarHorarioService().executar(id_funcionario_logado,data,hora)

    self._validar_data_hora(id_funcionario_logado,data,horario_escolhido)

    #Selecione o nome do cliente
    cliente_escolhido_id = BuscarOuCadastrarClienteService().executar(nome,num)

    #Selecione o servico
    servicos_ids = SelecionarServicosService().executar(nomesServicos)

    #Passar para o banco
    repo_agendamento = AgendamentoRepository()
    agendamento = repo_agendamento.criar(cliente_escolhido_id,id_funcionario_logado,horario_escolhido,data,observacao)
    agendamento_id = agendamento.id

    #Itero a lista dos ids dos servicos escolhidos e salvo na tabela com id do mesmo agendamento
    for servico_id in servicos_ids:
      repo_agendamento.vincular_servico(agendamento_id,servico_id)
    return True

  @staticmethod
  def _selecionar_data(data:str) -> datetime:
    #Pego a data atual
    dataAtual:str = datetime.now()

    #Transformo a data do usuario pro formato
    dataUsuario:str = datetime.strptime(data, "%d/%m/%Y")

    #Se aconteceu antes retorna None
    # if dataUsuario.date() < dataAtual.date():
    #   raise AgendamentoError("Essa data esta no passado")


    #Se tiver tudo certo retorno a data
    return dataUsuario

  @staticmethod
  def _validar_data_hora(funcionario_id:int,data:datetime,hora) -> None:
    agendamento_mesma_data = AgendamentoRepository().buscar_por_horario(funcionario_id,data.date(),hora)

    if agendamento_mesma_data:
      raise AgendamentoError("Ja existe um agendamento nessa data")
