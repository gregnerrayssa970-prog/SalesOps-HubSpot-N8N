# SalesOps com HubSpot Free + n8n

Operação de vendas completa montada na **HubSpot (plano gratuito)** e automatizada com **n8n**: funil, governança de dados, cadência, pós-venda, lead scoring, distribuição de leads, monitor de erros e dashboard.

> **Todos os dados são fictícios.** Nomes, e-mails e valores foram criados para o projeto.

## Cenário

- Venda B2C de um programa de férias (clube de férias), com ticket médio de **R$ 80 mil**.
- O decisor costuma ser o casal, e o evento central da venda é a **apresentação agendada**. A maioria fecha na própria apresentação.
- Base: 45 contatos e 45 negócios.

## Funil de vendas (8 etapas)

`Novo Lead → Contato Feito → Qualificado → Apresentação Agendada → Compareceu → Negociação → Fechado Ganho / Fechado Perdido`

Cada etapa tem uma probabilidade definida. Quatro visualizações de governança apontam dados faltando: perdido sem motivo, agendado sem data, ganho sem valor e compareceu sem status.

## Pós-venda: pipeline de tickets "Jornada do Associado"

`Boas-vindas → Ativação → Primeira reserva → Associado ativo → Em risco → Renovação → Concluído / Cancelado`

## Arquitetura

![Arquitetura do projeto](Prints/arquitetura_salesops.png)

HubSpot (negócios, contatos, tickets, tarefas)
      ▲  API v3 (search, batch/update, associations)
      │
     n8n ── Fluxos 1 a 6 (agendados)
      │        └─ erro em qualquer fluxo ──► Fluxo 0 (monitor) ──► tarefa na HubSpot
      ▼
Google Sheets (base diária) ──► Data Studio (dashboard)
```

## Automações

| # | Fluxo | Frequência | O que faz |
|---|-------|-----------|-----------|
| 0 | Monitor de erros | quando algum fluxo falha | Cria uma tarefa de prioridade alta na HubSpot com o fluxo, o nó, a mensagem de erro e um checklist de diagnóstico |
| 1 | Ganho gera ticket de onboarding | a cada 1h | Negócio em Fechado Ganho vira ticket de Boas-vindas, associado ao negócio e ao contato, com prioridade por regra (valor e prazo de arrependimento) |
| 2 | Alerta de SLA por etapa | a cada 1h | Negócio parado além do SLA da etapa gera tarefa para o vendedor. Com 2× o SLA, o alerta é escalado |
| 3 | Lead scoring | a cada 6h | Calcula `score_lead` (0–100) por origem, etapa, data da apresentação, remarcações, no-show e atividade recente |
| 4 | Ativação pós-venda | diário, 8h | Quando termina o período de arrependimento, move o ticket de Boas-vindas para Ativação (exceto risco alto) |
| 5 | Distribuição por carga | a cada 2h | Atribui negócios sem vendedor, do maior score para o menor, ao vendedor com menos negócios abertos |
| 6 | Base do dashboard | diário, 7h | Exporta todos os negócios para o Google Sheets (upsert por id), base do dashboard no Data Studio |

Todos os fluxos são **idempotentes**: rodar duas vezes não duplica tickets, tarefas nem atualizações.

### Regras de negócio

**Prioridade do ticket (Fluxo 1)**
- Baixa: período de arrependimento já terminou.
- Alta: valor ≥ R$ 100 mil ou faltam ≤ 3 dias para o fim do arrependimento.
- Média: demais casos.

**SLA por etapa (Fluxo 2)**

| Etapa | SLA |
|---|---|
| Novo Lead | 24h |
| Contato Feito | 48h |
| Qualificado | 72h |
| Apresentação Agendada | 24h após a data da apresentação |
| Compareceu | 24h |
| Negociação | 168h |

**Lead scoring (Fluxo 3)**
- Origem: Evento 30, Indicação 25, Captação 20, WhatsApp 10, Instagram 10.
- Etapa: de 0 (Novo Lead) até 45 (Negociação).
- Apresentação nos próximos 7 dias: +10.
- Cada remarcação: −10.
- No-show: −15.
- Atividade nos últimos 3 dias: +10. Nenhuma atividade em 14 dias: −10.

## Resultados (base fictícia)

- Conversão total: **13,3%**. No-show: **5,6%**.
- Conversão por origem: Evento 28,6%, Captação 16,7%, WhatsApp 9,5%, Indicação 0%.
- **Validação do score** em negócios fechados: ganhos tinham média 60 contra 43,75 dos perdidos. Score ≥ 60 fechou 80%; score < 60 fechou 40%.
- Distribuição equilibrada entre os vendedores: 12 / 12 / 11 negócios abertos.

## Estrutura do repositório

```
fluxos/      JSON dos 7 fluxos do n8n (importar direto)
codigo/      Regras em JavaScript usadas nos nós Code
dados/       Base fictícia de negócios (CSV)
planilhas/   KPIs e validação do score (xlsx)
prints/      Capturas da HubSpot, do n8n e do dashboard
```

## Como importar no n8n

1. Na HubSpot, crie uma **Service Key** com escopos de CRM (negócios, contatos, tickets, tarefas).
2. No n8n, crie uma credencial do tipo **HubSpot Service Key**.
3. Em **Create workflow → ⋯ → Import from file**, escolha um JSON da pasta `fluxos/`.
4. Em cada nó HTTP, selecione a credencial (Authentication = *Predefined Credential Type*).
5. Ajuste o nó **Config** com os IDs do seu pipeline e das suas propriedades.
6. Publique o Fluxo 0 primeiro e escolha-o como **Error Workflow** nas configurações dos demais.

> Nenhum token ou chave está salvo nos arquivos. As credenciais ficam apenas no n8n.

## Limites do plano gratuito e como contornei

| Limite da HubSpot Free | Solução |
|---|---|
| Sem workflows | Automação no n8n via API |
| Sem lead scoring nativo | Score calculado no n8n e gravado em propriedade |
| Sem rodízio de leads e poucos usuários | Propriedade "Vendedor" + distribuição por carga no n8n |
| Sem campo obrigatório por etapa | Visualizações de governança + alertas |
| Relatórios limitados | Google Sheets + Data Studio |

## Prints

### Funil de vendas
![Funil](Prints/01_funil_negocios.png)

### Negócio com score, vendedor e alerta de SLA
![Negócio](Prints/02_negocio_detalhe.png)

### Governança de dados
![Governança](Prints/03_governanca.png)

### Pós-venda: Jornada do Associado
![Tickets](Prints/04_tickets_jornada.png)

### Tarefas criadas pelo n8n
![Tarefas](Prints/05_tarefas_automaticas.png)
![Detalhe da tarefa de erro](Prints/05b_tarefa_erro_detalhe.png)

### Fluxos no n8n
![Fluxos](Prints/06_n8n_lista_fluxos.png)
![Fluxo SLA](Prints/07_n8n_fluxo_sla.png)
![Execuções](Prints/08_n8n_execucoes.png)

### Dashboard
![Dashboard](Prints/09_dashboard.png)

### Validação do lead scoring
![Score](Prints/10_planilha_score.png)


## Ferramentas

HubSpot CRM · n8n · JavaScript · API REST · Google Sheets · Data Studio · Excel
