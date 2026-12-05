from datetime import datetime, timedelta
from utils.excecoes import AgendamentoError


def gerar_horarios() -> list:
  #Inicio a lista horarios
  horarios = []

  horaI:int = 6
  horaF:int = 23

  #Inicio no horarioI e finalizo na horaF, de 15 em 15 minutos
  atual = datetime.strptime(f"{horaI}:00","%H:%M")
  fim = datetime.strptime(f"{horaF}:00","%H:%M")

  while atual <= fim:
    horarios.append(atual.time())
    atual += timedelta(minutes=15)

    #Retorno os horarios
  return horarios


def converter_hora(hora):
  if isinstance(hora,str):
    hora = datetime.strptime(hora,"%H:%M").time()
  elif hora is None:
    raise AgendamentoError("Nao foi possivel converter a hora")
  return hora


def converter_data(data):
  if isinstance(data,str):
    data = datetime.strptime(data, "%d/%m/%Y").date()
  elif data is None:
    raise AgendamentoError("Nao foi possivel converter a data")

  return data
