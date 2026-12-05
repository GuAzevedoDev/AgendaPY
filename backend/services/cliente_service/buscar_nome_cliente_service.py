from repositories import ClienteRepository

class BuscarNomeClienteService:
  #Usado no autocomplete do agendamento: devolve (id, nome, numero)
  def executar(self,nome:str) -> list:
    clientes_encontrados = ClienteRepository().pesquisar_por_nome(nome)
    lista_clientes = []
    for cliente in clientes_encontrados:
      lista_clientes.append((cliente.id,cliente.nome,cliente.numero))
    return lista_clientes
