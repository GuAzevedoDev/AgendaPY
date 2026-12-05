from models import db,Anamnese

class AnamneseRepository:
  def listar_todas(self) -> list:
    anamneses = Anamnese.query.join(Anamnese.cliente).order_by(Anamnese.data_de_atualizacao.desc()).all()
    return anamneses

  def buscar_por_id(self,anamnese_id:int) -> "Anamnese | None":
    return Anamnese.buscar_por_id(anamnese_id)

  def buscar_por_cliente(self,cliente_id:int) -> "Anamnese | None":
    return Anamnese.query.filter_by(cliente_id = cliente_id).first()

  def criar(self,cliente_id:int,respostas:dict) -> Anamnese:
    anamnese = Anamnese(cliente_id = cliente_id,respostas = respostas)
    anamnese.salvar()
    return anamnese

  def atualizar_respostas(self,anamnese:Anamnese,respostas:dict) -> None:
    anamnese.respostas = respostas
    db.session.commit()

  def deletar(self,anamnese:Anamnese) -> None:
    anamnese.deletar()
