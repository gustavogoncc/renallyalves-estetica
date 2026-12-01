# Página de agendamento — Renally Alves | Estética

## Fluxo implementado

1. A cliente escolhe procedimentos avulsos (um ou mais) ou um combo.
2. Um calendário permite indicar uma data de preferência nos próximos 60 dias.
3. A cliente pode indicar período preferido: sem preferência, manhã ou tarde.
4. A cliente informa nome e WhatsApp.
5. A página monta um resumo e abre uma conversa com a Renally no WhatsApp com o pedido preenchido.

Os combos e serviços que os originam são caminhos mutuamente exclusivos no formulário, para evitar somar valores ou repetir procedimentos sem uma regra comercial confirmada. Os valores vêm da lista enviada pela Renally.

## Limite atual

Esta é uma solicitação de agendamento, não uma reserva confirmada. O calendário não consulta agenda nem distingue dias vagos de ocupados. O aviso junto ao calendário e o resumo explicam que a data é uma preferência sujeita à confirmação manual pelo WhatsApp. O site não salva os dados do formulário.

Google Calendar foi escolhido como fonte. A janela informada é de segunda a sábado, das 9h às 18h, no fuso `America/Fortaleza`; domingo fica fechado. As estimativas iniciais são 30 minutos para design de sobrancelha e de uma a duas horas para outros procedimentos e combos. A interface e o endpoint usam provisoriamente até duas horas para cada procedimento não relacionado a sobrancelha e para cada combo. Se vários procedimentos avulsos forem selecionados, essas durações são somadas. Os tempos podem ser ajustados em `agendamento.html` quando a Renally os confirmar.

## Para habilitar disponibilidade ao vivo

- A conta Google da Renally precisa implantar o web app em `integrations/google-calendar/Code.gs` e autorizar acesso de leitura ao próprio calendário.
- Inserir a URL de implantação no campo `calendarAvailabilityEndpoint` em `js/site-config.js`.
- Revisar as durações de serviço assim que houver tempos reais. A estimativa conservadora de duas horas pode ocultar horários que seriam suficientes para um procedimento rápido.
- Definir política para combinar combos e itens avulsos (a página atual oferece uma modalidade por pedido).
- Definir deslocamento, cobertura e eventual taxa de visita.
- Integrar uma plataforma ou backend capaz de consultar e bloquear um horário durante a confirmação.
- Validar valores de combos: eles não correspondem à soma simples dos valores individuais informados.

Até o endpoint ser implantado e conectado, a página continua no modo de preferência de data. Quando o endpoint estiver ativo, ela mostrará somente horários livres no momento da consulta; a solicitação ainda precisa ser confirmada pelo WhatsApp e não bloqueia o horário.

## Preparação para medir interesse

`js/analytics.js` está preparado para enviar eventos ao GA4 depois que um Measurement ID (`G-...`) for configurado em `js/site-config.js`:

- `booking_page_open` e `combo_booking_open` nos CTAs da landing.
- `procedure_selected` e `combo_selected` durante a seleção.
- `booking_preference_selected`, `booking_period_selected` e `booking_form_started` durante o pedido.
- `booking_request_whatsapp` ao abrir a mensagem de pedido no WhatsApp.

O Measurement ID está vazio, então nenhum dado é enviado ou agregado por enquanto. `booking_request_whatsapp` mede a saída para o WhatsApp, não um agendamento confirmado ou atendimento realizado; para medir conclusões, elas precisam ser registradas na agenda ou em outro sistema. Nome, telefone, data exata e conteúdo da mensagem não são enviados à análise.
