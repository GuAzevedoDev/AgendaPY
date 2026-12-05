from repositories import ClienteRepository

class ListarClientesService:
  def executar(self) -> list:
    clientes = ClienteRepository().listar_todos()
    return [cliente.to_dict() for cliente in clientes]
