from utils.excecoes import ClienteError
from .criar_cliente_service import CriarClienteService

class CadastrarClienteService:
  #Cadastro manual (tela de clientes): nome e numero sao obrigatorios
  def executar(self,nome:str,numero:str) -> dict:
    nome = nome.strip()
    numero = numero.strip()

    if not nome or not numero:
      raise ClienteError("Preencha todos os campos")

    cliente_id = CriarClienteService().executar(nome,numero)
    return {"id": cliente_id, "nome": nome, "numero": numero}
