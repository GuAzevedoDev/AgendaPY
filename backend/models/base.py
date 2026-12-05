from datetime import datetime
from . import db

class Base(db.Model):
  __abstract__ = True
  id = db.Column(db.Integer,primary_key = True)
  data_de_criacao = db.Column(db.DateTime, default = datetime.now, nullable = False)
  data_de_atualizacao = db.Column(db.DateTime,default = datetime.now,onupdate = datetime.now,nullable = False)

  #CRUD comum a todas as tabelas (cada metodo faz o proprio commit)
  def salvar(self) -> None:
    db.session.add(self)
    db.session.commit()

  def deletar(self) -> None:
    db.session.delete(self)
    db.session.commit()

  @classmethod
  def buscar_por_id(cls,id:int):
    return cls.query.filter_by(id = id).first()

  @classmethod
  def listar_todos(cls) -> list:
    return cls.query.all()
