from app import app
from utils.excecoes import AgendaPy, FuncionarioError
from services.funcionario_service.verificar_nome_funcionario_service import VerificarNomeFuncionarioService
from services.funcionario_service.cadastrar_funcionario_service import CadastrarFuncionarioService
from services.funcionario_service.excluir_funcionario_service import ExcluirFuncionarioService
from services.servico_service.cadastrar_servico_service import CadastrarServicoService
from services.servico_service.listar_servicos_service import ListarServicosService
from services.servico_service.excluir_servico_service import ExcluirServicoService
from services.cliente_service.criar_cliente_service import CriarClienteService


def cadastrar_funcionario():
    while True:
      nome = input("Digite seu nome: ")
      try:
        VerificarNomeFuncionarioService().executar(nome)
        break
      except FuncionarioError as e:
        print(e)

    cargo = input("Digite seu cargo [dono] // [profissional]: ")
    funcao = input("Digite sua funcao: ")
    senha = input("Digite sua senha: ")

    CadastrarFuncionarioService().executar(nome,cargo,funcao,senha)
    print(f"Funcionario {nome} adicionado!")

def cadastrar_servico():
    nome = input("Nome do servico: ").strip()
    while True:
        duracao_texto = input("Duracao (minutos): ").strip()
        try:
            duracao = int(duracao_texto)
            break
        except ValueError:
            print("Duracao invalida, digite um numero inteiro.")

    CadastrarServicoService().executar(nome, duracao)
    print(f"Servico '{nome}' cadastrado!")

def cadastrar_cliente():
    nome = input("Nome do cliente: ").strip()
    numero = input("Numero do cliente: ").strip()

    CriarClienteService().executar(nome, numero)
    print(f"Cliente '{nome}' cadastrado!")

def excluir_funcionario():
    nome = input("Nome do funcionario a excluir: ").strip()
    ExcluirFuncionarioService().executar(nome)
    print(f"Funcionario '{nome}' excluido!")

def mostrar_servicos():
    servicosEncontrados = ListarServicosService().executar()

    #Se nao exitir retorno lista vazia
    for item in servicosEncontrados:
        print(item)

def excluir_servico():
    print("Qual nome do servico?")
    nome_servico = input()
    try:
        ExcluirServicoService().executar(nome_servico)
        print(f"Servico {nome_servico} excluido")
    except Exception as e:
        print(e)

OPCOES = {
    "1": ("Cadastrar funcionario", cadastrar_funcionario),
    "2": ("Cadastrar servico", cadastrar_servico),
    "3": ("Cadastrar cliente", cadastrar_cliente),
    "4": ("Excluir funcionario", excluir_funcionario),
    "5":("Mostrar servicos", mostrar_servicos),
    "6":("Excluir servico", excluir_servico)
}


def menu():
    print("\n--- AgendaPY: cadastros manuais ---")
    for chave, (rotulo, _) in OPCOES.items():
        print(f"{chave} - {rotulo}")
    print("0 - Sair")
    return input("Escolha uma opcao: ").strip()


if __name__ == "__main__":
    with app.app_context():
        while True:
            opcao = menu()

            if opcao == "0":
                break

            acao = OPCOES.get(opcao)
            if not acao:
                print("Opcao invalida.")
                continue

            try:
                acao[1]()
            except AgendaPy as e:
                print(f"Erro: {e}")
