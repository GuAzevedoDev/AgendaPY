from repositories import AnamneseRepository
from .avaliacao import avaliacao_concluida

class ListarFichasService:
  def executar(self) -> list:
    anamneses = AnamneseRepository().listar_todas()
    fichas = []
    for anamnese in anamneses:
      fichas.append({
        "id": anamnese.id,
        "cliente_id": anamnese.cliente_id,
        "nome": anamnese.cliente.nome,
        "numero": anamnese.cliente.numero,
        "data": anamnese.data_de_atualizacao.strftime("%d/%m/%Y"),
        "data_iso": anamnese.data_de_atualizacao.strftime("%Y-%m-%d"),
        "avaliacao_concluida": avaliacao_concluida(anamnese.respostas),
      })
    return fichas
