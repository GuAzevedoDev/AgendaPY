from repositories import AnamneseRepository
from utils.excecoes import AnamneseError
from .salvar_respostas_service import SalvarRespostasService

class AtualizarFichaService:
  def executar(self,anamnese_id,respostas:dict) -> None:
    if not anamnese_id or not respostas or not isinstance(respostas, dict):
      raise AnamneseError("Preencha todos os campos obrigatorios")

    anamnese = AnamneseRepository().buscar_por_id(anamnese_id)
    if not anamnese:
      raise AnamneseError("Ficha nao encontrada")

    SalvarRespostasService().executar(anamnese.cliente_id,respostas)
