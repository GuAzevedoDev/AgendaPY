from repositories import ServicoRepository

class ListarServicosService:
  def executar(self) -> list:
    servicosEncontrados = ServicoRepository().listar_todos()

    #Se nao exitir retorno lista vazia
    if not servicosEncontrados:
      return []

    return servicosEncontrados
