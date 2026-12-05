from models import Servicos

class ServicoRepository:
  def buscar_por_nome(self,nome:str) -> "Servicos | None":
    return Servicos.query.filter_by(nome = nome).first()

  def pesquisar_por_nome(self,servico:str) -> list:
    return Servicos.query.filter(Servicos.nome.ilike(f"%{servico}%")).all()

  def listar_todos(self) -> list:
    return Servicos.listar_todos()

  def criar(self,nome:str,duracao_min:int) -> Servicos:
    servico = Servicos(nome = nome,duracao_min = duracao_min)
    servico.salvar()
    return servico

  def deletar(self,servico:Servicos) -> None:
    servico.deletar()
