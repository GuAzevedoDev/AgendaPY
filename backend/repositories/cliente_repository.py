from models import Clientes

class ClienteRepository:
  def buscar_por_id(self,cliente_id:int) -> "Clientes | None":
    return Clientes.buscar_por_id(cliente_id)

  def buscar_por_nome(self,nome:str) -> "Clientes | None":
    return Clientes.query.filter_by(nome = nome).first()

  def pesquisar_por_nome(self,nome:str) -> list:
    #ilike faz a pesquisa sem comparar maiusculas e minusculas, mas existe tambem o like(ele compara)
    return Clientes.query.filter(Clientes.nome.ilike(f"%{nome}%")).all()

  def listar_todos(self) -> list:
    return Clientes.listar_todos()

  def criar(self,nome:str,numero:str) -> Clientes:
    cliente = Clientes(nome = nome,numero = numero)
    cliente.salvar()
    return cliente

  def deletar(self,cliente:Clientes) -> None:
    cliente.deletar()
