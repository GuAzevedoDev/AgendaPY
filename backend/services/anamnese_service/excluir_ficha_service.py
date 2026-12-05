from repositories import AnamneseRepository
from utils.excecoes import AnamneseError

class ExcluirFichaService:
  def executar(self,anamnese_id) -> None:
    if not anamnese_id:
      raise AnamneseError("Ficha nao informada")

    repo_anamnese = AnamneseRepository()
    anamnese = repo_anamnese.buscar_por_id(anamnese_id)
    if not anamnese:
      raise AnamneseError("Ficha nao encontrada")

    repo_anamnese.deletar(anamnese)
