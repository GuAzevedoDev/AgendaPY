from repositories import FuncionarioRepository

class ListarFuncionariosService:
  def executar(self) -> list:
    funcionarios = FuncionarioRepository().listar_todos()
    return [funcionario.to_dict() for funcionario in funcionarios]
