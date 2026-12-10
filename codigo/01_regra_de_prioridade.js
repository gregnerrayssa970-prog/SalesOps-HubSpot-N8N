const cfg = $('Config').first().json;
const hoje = new Date(); hoje.setUTCHours(0, 0, 0, 0);
return $input.all().map((item, i) => {
  const deal = item.json;
  const base = $('Separar negócios').all()[i].json;
  const contatos = (deal.associations?.contacts?.results || []).map(c => c.id);
  const fech = new Date(base.closedate || Date.now());
  fech.setUTCHours(0, 0, 0, 0);
  fech.setUTCDate(fech.getUTCDate() + 7);
  const fim = fech.toISOString().slice(0, 10);

  // Regra de prioridade
  const valor = Number(deal.properties?.amount || 0);
  const diasRestantes = Math.round((fech - hoje) / 86400000);
  let prioridade = 'MEDIUM';
  if (diasRestantes < 0) prioridade = 'LOW';                         // arrependimento já passou
  else if (valor >= 100000 || diasRestantes <= 3) prioridade = 'HIGH'; // venda grande ou prazo curto

  const associations = [{ to: { id: base.dealId }, types: [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 28 }] }];
  contatos.forEach(id => associations.push({ to: { id }, types: [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 16 }] }));
  const properties = {
    subject: 'Onboarding - ' + base.nome,
    content: `Ticket criado automaticamente pelo n8n quando o negócio foi para Fechado Ganho. Prioridade ${prioridade}: valor R$ ${valor.toLocaleString('pt-BR')}, ${diasRestantes} dia(s) até o fim do arrependimento.`,
    hs_pipeline: cfg.ticketPipeline,
    hs_pipeline_stage: cfg.ticketEtapaBoasVindas,
    hs_ticket_priority: prioridade
  };
  properties[cfg.propTipoTicket] = cfg.valorOnboarding;
  properties[cfg.propFimArrependimento] = fim;
  return { json: { dealId: base.dealId, body: { properties, associations } } };
});