from .listar_funcionarios_service import ListarFuncionariosService

class ListarFuncionariosFinanceiroService:
  #A dona (id 1) ve o financeiro de todos; os outros so o proprio
  def executar(self,funcionario_id_logado:int) -> list:
    todosFuncionarios = ListarFuncionariosService().executar()

    if funcionario_id_logado == 1:
      funcionarios = todosFuncionarios
    else:
      funcionarios = [f for f in todosFuncionarios if f["id"] == funcionario_id_logado]

    return funcionarios
