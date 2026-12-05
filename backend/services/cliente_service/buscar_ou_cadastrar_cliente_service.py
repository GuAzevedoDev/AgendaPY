from repositories import ClienteRepository
from .criar_cliente_service import CriarClienteService

class BuscarOuCadastrarClienteService:
  #Procura o cliente pelo nome; se nao existir, cadastra. Retorna o id.
  def executar(self,nome:str,num:str) -> int:
    cliente_encontrado = ClienteRepository().buscar_por_nome(nome)

    if not cliente_encontrado:
      clienteCadastrado = CriarClienteService().executar(nome,num)
      return clienteCadastrado
    cliente_encontrado_id = cliente_encontrado.id

    return cliente_encontrado_id
