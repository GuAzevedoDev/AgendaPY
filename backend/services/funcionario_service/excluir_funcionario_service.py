from repositories import FuncionarioRepository
from utils.excecoes import FuncionarioError

class ExcluirFuncionarioService:
  def executar(self,nome:str) -> None:
    repo_funcionario = FuncionarioRepository()
    funcionario_encontrado = repo_funcionario.buscar_por_nome(nome)

    if not funcionario_encontrado:
      raise FuncionarioError("Funcionario nao encontrado")

    repo_funcionario.deletar(funcionario_encontrado)
