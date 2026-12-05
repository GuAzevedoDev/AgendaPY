from models import db,Agendamentos,ServicosAgendamentos

class AgendamentoRepository:
  def buscar_por_horario(self,funcionario_id:int,data,hora) -> "Agendamentos | None":
    return Agendamentos.query.filter_by(funcionario_id = funcionario_id , data = data , horario = hora).first()

  def listar_do_dia(self,data,funcionario_id:int) -> list:
    return Agendamentos.query.filter_by(funcionario_id = funcionario_id,data = data).all()

  def criar(self,cliente_id:int,funcionario_id:int,horario,data,observacao:str) -> Agendamentos:
    agendamento = Agendamentos(cliente_id = cliente_id,funcionario_id = funcionario_id,horario = horario,data = data,observacao = observacao)
    agendamento.salvar()
    return agendamento

  def vincular_servico(self,agendamento_id:int,servico_id:int) -> None:
    ServicosAgendamentos(servico_id = servico_id,agendamento_id = agendamento_id).salvar()

  def registrar_pagamento(self,agendamento:Agendamentos,valor_pago,forma_pagamento:str,status:str) -> None:
    agendamento.valor_pago = valor_pago
    agendamento.forma_pagamento = forma_pagamento
    agendamento.status = status
    db.session.commit()

  def excluir_servicos_vinculados(self,agendamento_id:int) -> None:
    #Um agendamento pode ter varios servicos vinculados, entao precisa apagar todos
    agendamentos_servicos = ServicosAgendamentos.query.filter_by(agendamento_id = agendamento_id).all()

    for agendamento_servico in agendamentos_servicos:
      db.session.delete(agendamento_servico)

    db.session.commit()

  def deletar(self,agendamento:Agendamentos) -> None:
    agendamento.deletar()

  def trazer_agendamentos_do_mes(self,funcionario_id:int,primeiro_dia,ultimo_dia) -> list:
    agendamentos = Agendamentos.query.filter(
      Agendamentos.funcionario_id == funcionario_id,
      Agendamentos.data >= primeiro_dia,
      Agendamentos.data <= ultimo_dia,
    ).all()

    return agendamentos

  def somar_valor_pago_do_mes(self,funcionario_id:int,primeiro_dia,ultimo_dia) -> int:
    total = db.session.query(db.func.coalesce(db.func.sum(Agendamentos.valor_pago),0)).filter(
      Agendamentos.funcionario_id == funcionario_id,
      Agendamentos.status == 'confirmado',
      Agendamentos.data >= primeiro_dia,
      Agendamentos.data <= ultimo_dia,
    ).scalar()

    return total

  def somar_valor_pago_por_servicos(
    self,
    funcionario_id: int,
    primeiro_dia,
    ultimo_dia,
    servicos_ids: list[int],
):
    # 1º: pega os IDs dos agendamentos que têm pelo menos um dos serviços buscados
    subquery = db.session.query(Agendamentos.id).join(
        ServicosAgendamentos, ServicosAgendamentos.agendamento_id == Agendamentos.id
    ).filter(
        Agendamentos.funcionario_id == funcionario_id,
        Agendamentos.status == 'confirmado',
        Agendamentos.data >= primeiro_dia,
        Agendamentos.data <= ultimo_dia,
        ServicosAgendamentos.servico_id.in_(servicos_ids),
    ).distinct().subquery()

    # 2º: soma o valor_pago desses agendamentos, cada um contado uma única vez
    total = db.session.query(
        db.func.coalesce(db.func.sum(Agendamentos.valor_pago), 0)
    ).filter(
        Agendamentos.id.in_(subquery)
    ).scalar()

    return total
