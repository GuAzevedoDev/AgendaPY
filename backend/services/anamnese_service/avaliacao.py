# Secoes preenchidas so pela equipe (ver SECOES_PROFISSIONAL em
# frontend/js/data/anamnese_perguntas.js). A ficha e considerada
# "avaliada" quando pelo menos um campo dessas secoes foi preenchido.
SECOES_AVALIACAO_PROFISSIONAL = ["avaliacao_clinica_pele", "plano_tratamento"]


def avaliacao_concluida(respostas:dict) -> bool:
  for secao_id in SECOES_AVALIACAO_PROFISSIONAL:
    secao_respostas = (respostas or {}).get(secao_id) or {}
    if any(secao_respostas.values()):
      return True
  return False
