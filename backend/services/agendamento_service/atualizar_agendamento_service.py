from repositories import AgendamentoRepository
from utils.excecoes import AgendamentoError
from services.cliente_service.buscar_ou_cadastrar_cliente_service import BuscarOuCadastrarClienteService
from services.servico_service.selecionar_servicos_service import SelecionarServicosService

FORMAS_DE_PAGAMENTO = ["pix", "debito", "dinheiro", "credito"]


class AtualizarAgendamentoService:
  #Atualizacao (PUT): so mexe nos campos que vieram no JSON.
  #Campos aceitos: nomeCliente (+ numeroCliente), nomesServicos, valorAgendamento,
  #formaPagamento e observacao. O repository grava so o que de fato mudou.
  def executar(self,agendamento_id:int,dados:dict) -> list:
    if not isinstance(dados, dict) or not dados:
      raise AgendamentoError("Nada para atualizar")

    repo_agendamento = AgendamentoRepository()
    agendamento = repo_agendamento.buscar_por_id(agendamento_id)
    if not agendamento:
      raise AgendamentoError("Agendamento não encontrado")

    campos = {}

    #Valida tudo antes de mexer em cliente (buscar/cadastrar cliente grava no banco)
    if "nomesServicos" in dados:
      campos["servicos_ids"] = self._servicos(dados.get("nomesServicos"))

    if "valorAgendamento" in dados or "formaPagamento" in dados:
      if agendamento.status != "confirmado":
        raise AgendamentoError("Registre o pagamento antes de alterar o valor")

      if "valorAgendamento" in dados:
        campos["valor_pago"] = self._valor(dados.get("valorAgendamento"))

      if "formaPagamento" in dados:
        forma = dados.get("formaPagamento")
        if forma not in FORMAS_DE_PAGAMENTO:
          raise AgendamentoError("Forma de pagamento inválida")
        campos["forma_pagamento"] = forma

    if "observacao" in dados:
      campos["observacao"] = str(dados.get("observacao") or "").strip()

    if "nomeCliente" in dados:
      nome = str(dados.get("nomeCliente") or "").strip()
      if not nome:
        raise AgendamentoError("Informe o nome da cliente")
      numero = str(dados.get("numeroCliente") or "").strip()
      #Troca a cliente do agendamento (se o nome nao existir, cadastra como no agendamento novo)
      campos["cliente_id"] = BuscarOuCadastrarClienteService().executar(nome, numero)

    if not campos:
      raise AgendamentoError("Nada para atualizar")

    return repo_agendamento.atualizar(agendamento, campos)

  @staticmethod
  def _servicos(nomes) -> list:
    if not isinstance(nomes, list) or not nomes:
      raise AgendamentoError("Selecione pelo menos um serviço")

    servicos_ids = SelecionarServicosService().executar(nomes)
    if not servicos_ids:
      raise AgendamentoError("Nenhum desses serviços está cadastrado")
    return servicos_ids

  @staticmethod
  def _valor(valor) -> float:
    try:
      valor_formatado = float(str(valor or "").replace(",", "."))
    except ValueError:
      raise AgendamentoError("Valor inválido")

    if valor_formatado <= 0:
      raise AgendamentoError("Valor inválido")
    #Duas casas, como no banco: assim "60,555" e comparado ja arredondado
    return round(valor_formatado, 2)
