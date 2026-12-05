export async function listarFuncionarios() {
  const resposta = await fetch("/funcionarios/");
  return await resposta.json();
}

export async function listarFuncionariosFinanceiro() {
  const resposta = await fetch("/funcionarios/financeiro");
  return await resposta.json();
}
