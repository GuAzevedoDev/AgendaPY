from repositories import AnamneseRepository
from utils.excecoes import AnamneseError
from .avaliacao import avaliacao_concluida

class ObterFichaService:
  def executar(self,anamnese_id) -> dict:
    if not anamnese_id:
      raise AnamneseError("Ficha nao informada")

    anamnese = AnamneseRepository().buscar_por_id(anamnese_id)
    if not anamnese:
      raise AnamneseError("Ficha nao encontrada")

    return {
      "id": anamnese.id,
      "cliente_id": anamnese.cliente_id,
      "nome": anamnese.cliente.nome,
      "numero": anamnese.cliente.numero,
      "respostas": anamnese.respostas,
      "data": anamnese.data_de_atualizacao.strftime("%d/%m/%Y"),
      "avaliacao_concluida": avaliacao_concluida(anamnese.respostas),
    }
