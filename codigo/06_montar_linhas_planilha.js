const stages = $('Ler etapas do pipeline').first().json.stages || [];
const nome = Object.fromEntries(stages.map(s => [s.id, s.label]));
const d10 = v => (v ? String(v).slice(0, 10) : '');
const deals = $input.first().json.results || [];
const motivoKey = Object.keys(deals[0]?.properties || {}).find(k => k.startsWith('motivo')) || 'motivo_da_perda_do_negocio';
return deals.map(d => {
  const p = d.properties;
  const etapa = nome[p.dealstage] || p.dealstage;
  return { json: {
    id: d.id,
    negocio: p.dealname || '',
    etapa,
    status_final: etapa === 'Fechado Ganho' ? 'Ganho' : etapa === 'Fechado Perdido' ? 'Perdido' : 'Aberto',
    valor: Number(p.amount || 0),
    origem: (p.origem_do_lead_negocio || '(sem origem)').replace(/^whats.*/i, 'WhatsApp'),
    status_apresentacao: p.status_da_apresentacao || '',
    remarcacoes: Number(p.qtd_de_remarcacoes || 0),
    data_apresentacao: d10(p.data_da_apresentacao_negocio),
    data_fechamento: d10(p.closedate),
    motivo_perda: p[motivoKey] || '',
    score_lead: p.score_lead === null || p.score_lead === undefined ? '' : Number(p.score_lead),
    vendedor: p.vendedor || '(sem vendedor)',
    criado_em: d10(p.createdate),
    atualizado_em: new Date().toISOString().slice(0, 16).replace('T', ' ')
  }};
});