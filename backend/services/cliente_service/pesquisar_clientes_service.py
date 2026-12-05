from repositories import ClienteRepository
from .listar_clientes_service import ListarClientesService

class PesquisarClientesService:
  def executar(self,termo:str) -> list:
    if not termo or not termo.strip():
      return ListarClientesService().executar()
    clientes_encontrados = ClienteRepository().pesquisar_por_nome(termo.strip())
    return [cliente.to_dict() for cliente in clientes_encontrados]
