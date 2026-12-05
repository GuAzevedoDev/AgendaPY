from datetime import datetime
from utils.excecoes import AgendamentoError

#Hoje nao e chamado por nenhuma rota (a verificacao de horario no passado foi desativada).
#Fica aqui para quando for reativada no MarcarHorarioService.
class ValidarHorarioNaoPassadoService:
  def executar(self,data:datetime,horario_escolhido) -> None:
    agora = datetime.now()

    #Se a data escolhida for hoje, o horario tambem precisa ser validado
    if data.date() == agora.date() and horario_escolhido <= agora.time():
      raise AgendamentoError("Esse horario ja passou")
