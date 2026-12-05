from repositories import ClienteRepository
from utils.excecoes import ClienteError

class CriarClienteService:
  #Cria o cliente sem validar os campos (usado pelo agendamento e pela anamnese,
  #onde o numero pode vir vazio). Retorna o id.
  def executar(self,nome:str,numero:str) -> int:
    cliente = ClienteRepository().criar(nome,numero or "")
    cliente_id = cliente.id
    if not cliente_id:
      raise ClienteError("Nao foi possivel cadastrar o cliente")
    return cliente_id
