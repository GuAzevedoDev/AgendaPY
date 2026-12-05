from repositories import FuncionarioRepository
from werkzeug.security import generate_password_hash

class CadastrarFuncionarioService:
  def executar(self,nome:str,cargo:str,funcao:str,senha:str):
    senhaHex = generate_password_hash(senha)

    return FuncionarioRepository().criar(nome,cargo.lower(),funcao,senhaHex)
