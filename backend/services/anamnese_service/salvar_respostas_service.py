from repositories import AnamneseRepository

class SalvarRespostasService:
  #Cada cliente tem uma unica ficha: se ja existir, so troca as respostas
  def executar(self,cliente_id:int,respostas:dict):
    repo_anamnese = AnamneseRepository()
    anamnese = repo_anamnese.buscar_por_cliente(cliente_id)

    if anamnese:
      repo_anamnese.atualizar_respostas(anamnese,respostas)
    else:
      anamnese = repo_anamnese.criar(cliente_id,respostas)

    return anamnese
