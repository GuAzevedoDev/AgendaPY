from repositories import ServicoRepository
from utils.excecoes import ServicoError

class ExcluirServicoService:
  def executar(self,nome_servico:str):
    repo_servico = ServicoRepository()
    servico = repo_servico.buscar_por_nome(nome_servico)
    if not servico:
      raise ServicoError("Nao existe esse servico")

    repo_servico.deletar(servico)
    return servico
