from utils.excecoes import AgendamentoError
from utils.datas import gerar_horarios, converter_hora, converter_data
from .montar_grade_do_dia_service import MontarGradeDoDiaService

class SelecionarHorarioService:
  def executar(self,id_funcionario_logado:int, data:str, horario_escolhido:str):
    horarios = gerar_horarios()
    tudoHorarios = MontarGradeDoDiaService().executar(id_funcionario_logado,data)
    horario_escolhido = converter_hora(horario_escolhido)
    data = converter_data(data)
    ocupados = []
    for horario in tudoHorarios:
      if horario['status'] == 'Ocupado':
        ocupados.append(horario['hora'])

    if horario_escolhido not in horarios:
      raise AgendamentoError("Esse horario não é válido")

    if horario_escolhido in ocupados:
      raise AgendamentoError("Esse horario já está ocupado")

    return horario_escolhido
