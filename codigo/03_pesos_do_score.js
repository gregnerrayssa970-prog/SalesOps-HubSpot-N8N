// AJUSTE AQUI os pesos do score (0 a 100)
return [{ json: {
  pipeline: 'default',
  propOrigem: 'origem_do_lead_negocio',
  propStatus: 'status_da_apresentacao',
  propRemarcacoes: 'qtd_de_remarcacoes',
  propData: 'data_da_apresentacao_negocio',
  propScore: 'score_lead',
  // Origem: pesos baseados na conversão real da planilha de KPIs
  origem: { 'evento': 30, 'indicacao': 25, 'captacao': 20, 'whats': 10, 'instagram': 10 },
  // Etapa (nome sem acento, início do nome)
  etapa: { 'novo lead': 0, 'contato feito': 10, 'qualificado': 20, 'apresentacao agendada': 30, 'compareceu': 40, 'negociacao': 45 },
  apresentacaoEm7Dias: 10,
  porRemarcacao: -10,
  noShow: -15,
  atividadeRecente: 10,   // atividade nos últimos 3 dias
  semAtividade14d: -10
}}];