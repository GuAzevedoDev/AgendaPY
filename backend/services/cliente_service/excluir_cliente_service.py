from repositories import ClienteRepository
from utils.excecoes import ClienteError

class ExcluirClienteService:
  def executar(self,cliente_id) -> None:
    if not cliente_id:
      raise ClienteError("Cliente nao informado")

    cliente_id = int(cliente_id)
    repo_cliente = ClienteRepository()
    cliente = repo_cliente.buscar_por_id(cliente_id)
    if not cliente:
      raise ClienteError("Cliente nao encontrado")

    if cliente.agendamentos or cliente.anamnese:
      raise ClienteError("Cliente possui agendamentos ou anamnese vinculados e nao pode ser excluido")

    repo_cliente.deletar(cliente)
