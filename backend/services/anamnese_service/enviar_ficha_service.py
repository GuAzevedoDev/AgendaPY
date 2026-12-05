import re
from utils.excecoes import AnamneseError
from services.cliente_service.buscar_ou_cadastrar_cliente_service import BuscarOuCadastrarClienteService
from .salvar_respostas_service import SalvarRespostasService

NOME_REGEX = re.compile(r"^[A-Za-zÀ-ÖØ-öø-ÿ' \-]{1,100}$")
NUMERO_REGEX = re.compile(r"^[0-9()\-+ ]{1,20}$")

class EnviarFichaService:
  #Formulario publico: a propria cliente preenche
  def executar(self,nome:str,numero:str,respostas:dict) -> int:
    nome = nome.strip()
    numero = numero.strip()

    if not nome or not numero or not respostas or not isinstance(respostas, dict):
      raise AnamneseError("Preencha todos os campos obrigatorios")

    if not NOME_REGEX.match(nome) or not NUMERO_REGEX.match(numero):
      raise AnamneseError("Nome ou numero em formato invalido")

    cliente_id = BuscarOuCadastrarClienteService().executar(nome,numero)
    anamnese = SalvarRespostasService().executar(cliente_id,respostas)
    return anamnese.id
