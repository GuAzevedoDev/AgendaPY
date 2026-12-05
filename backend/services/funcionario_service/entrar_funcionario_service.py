from repositories import FuncionarioRepository
from utils.excecoes import FuncionarioError
from werkzeug.security import check_password_hash

class EntrarFuncionarioService:
  def executar(self,nome:str,senha:str):
    #validacao de formulario
    if not nome or not senha:
      raise FuncionarioError("Preencha todos os campos")

    #Tirar espaços vazios
    nome = nome.strip()
    senha = senha.strip()
    funcionario_encontrado = FuncionarioRepository().buscar_por_nome(nome)

    #Se nao encontrado ou a senha estiver errada, nao entra
    if not funcionario_encontrado or not check_password_hash(funcionario_encontrado.senha,senha):
      raise FuncionarioError("Credenciais invalidas")

    return funcionario_encontrado
