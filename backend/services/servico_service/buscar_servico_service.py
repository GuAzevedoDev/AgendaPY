from repositories import ServicoRepository

class BuscarServicoService:
  #Usado no autocomplete do agendamento: devolve (id, nome)
  def executar(self,servico:str) -> list:
    servicos_encontrados = ServicoRepository().pesquisar_por_nome(servico)
    nomes_servicos = []

    for servico in servicos_encontrados:
      nomes_servicos.append((servico.id,servico.nome))

    return nomes_servicos
