from models import Funcionarios

class FuncionarioRepository:
  def buscar_por_nome(self,nome:str) -> "Funcionarios | None":
    #ilike sem wildcard faz comparacao exata ignorando maiusculas/minusculas
    return Funcionarios.query.filter(Funcionarios.nome.ilike(nome)).first()

  def listar_todos(self) -> list:
    return Funcionarios.listar_todos()

  def criar(self,nome:str,cargo:str,funcao:str,senha:str) -> Funcionarios:
    funcionario = Funcionarios(nome = nome,cargo = cargo,funcao = funcao,senha = senha)
    funcionario.salvar()
    return funcionario

  def deletar(self,funcionario:Funcionarios) -> None:
    funcionario.deletar()
