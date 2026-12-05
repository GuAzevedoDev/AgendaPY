from repositories import FuncionarioRepository
from utils.excecoes import FuncionarioError

class VerificarNomeFuncionarioService:
  #Nao deixa cadastrar dois funcionarios com o mesmo nome
  def executar(self,nome:str) -> None:
    funcionarioExistente = FuncionarioRepository().buscar_por_nome(nome)

    if funcionarioExistente is not None:
      raise FuncionarioError(f"Funcionario '{nome}' ja existe, tente outro nome.")
