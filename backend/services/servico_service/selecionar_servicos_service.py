from utils.excecoes import ServicoError
from .listar_servicos_service import ListarServicosService

class SelecionarServicosService:
  #Recebe os nomes escolhidos na tela e devolve os ids dos servicos
  def executar(self,nomesServicos:list) -> list:
    servicos = ListarServicosService().executar()

    listaServicos = []

    #Se nao tiver servicos cadastrados
    if not servicos:
      raise ServicoError("Sem servicos cadastrados")

    #Passo por todos se bater com o nome digitado retorno a lista com os servicos selecionados
    for servico in servicos:
      for nome in nomesServicos:
        if servico.nome == nome:
          listaServicos.append(servico.id)

    return listaServicos
