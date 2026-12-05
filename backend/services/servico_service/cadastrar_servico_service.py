from repositories import ServicoRepository

class CadastrarServicoService:
  def executar(self,nome:str,duracao:int) -> int:
    servico = ServicoRepository().criar(nome,duracao)
    return servico.id
