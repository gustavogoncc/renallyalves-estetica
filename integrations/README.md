# Conectar agenda Google e métricas

## Google Calendar

A landing já tem um endpoint de leitura em `google-calendar/Code.gs`. Ele consulta o calendário padrão da conta que fizer a implantação e devolve somente horários livres. Títulos, nomes e descrições dos eventos nunca saem do Google Calendar.

1. Entre no Google com a conta da Renally e abra [Google Apps Script](https://script.google.com/).
2. Crie um projeto e copie o conteúdo de `google-calendar/Code.gs` para `Code.gs`.
3. Em **Configurações do projeto**, defina o fuso horário como `America/Fortaleza`.
4. Execute uma vez a função `authorizeCalendarAccess_` pelo editor para autorizar o acesso de leitura ao calendário.
5. Em **Implantar → Nova implantação → App da Web**, escolha executar como sua conta. Defina acesso público para que a landing consulte somente os horários livres. A conta que implanta precisa ser a conta cujo calendário deve ser lido.
6. Copie a URL terminada em `/exec` para `calendarAvailabilityEndpoint` em `js/site-config.js`.

O endpoint consulta segunda a sábado, das 09h às 18h, em `America/Fortaleza`; domingos não entram na agenda. Cada opção começa em intervalos de 30 minutos. Os pedidos continuam sujeitos à confirmação pelo WhatsApp, pois a consulta não bloqueia o horário.

### Duração temporária dos serviços

O formulário usa 30 minutos para design de sobrancelha e 120 minutos para cada procedimento de depilação e para cada combo. O limite de duas horas segue a ponta mais conservadora da estimativa informada. Se mais de um procedimento avulso for escolhido, os tempos são somados. Ajuste `data-duration` nos itens de `agendamento.html` quando Renally souber o tempo real de cada serviço. A troca de um pedido pelo WhatsApp ainda pode coincidir com outra solicitação antes da confirmação.

O código é somente leitura. Não cria eventos, não bloqueia horários e não confirma pedidos automaticamente.

## Google Analytics 4

`js/analytics.js` já instrumenta abertura da página de agendamento, seleção de procedimentos/combos, preferência de dia/período, início do formulário e saída para o WhatsApp. Para ativar o envio:

1. Crie uma propriedade GA4 e um fluxo de dados da Web para o domínio publicado.
2. Copie o Measurement ID no formato `G-XXXXXXXXXX` para `ga4MeasurementId` em `js/site-config.js`.
3. Confira os eventos em **Tempo real** e **DebugView** no GA4.

Sem esse ID, os eventos não são transmitidos nem guardados. O evento `booking_request_whatsapp` representa o clique para abrir a mensagem, não um pedido concluído; para medir agendamentos confirmados, é necessário registrá-los no calendário ou em outro sistema. O script evita enviar nome, telefone, data exata e texto da conversa ao GA4.

## Configuração local

`js/site-config.js` contém apenas valores públicos de integração. Nunca adicione senha, token OAuth, chave privada ou credencial de API nesse arquivo.
