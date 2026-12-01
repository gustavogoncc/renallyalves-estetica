# Renally Alves | Estética

Landing page e fluxo de solicitação de agendamento para Renally Alves Estética, com atendimento domiciliar em Borborema, PB.

## Páginas

- `index.html` — landing page com apresentação, procedimentos, combos, atendimento domiciliar, dúvidas e chamadas para agendamento.
- `agendamento.html` — seleção de procedimentos ou combo, escolha de data de preferência, dados de contato e envio do pedido pelo WhatsApp.

## Visualizar localmente

Abra `index.html` no navegador para ver a landing page. O link de agendamento leva para `agendamento.html`.

Para servir a pasta localmente, use uma extensão de servidor estático no editor (por exemplo, Live Server no VS Code), apontando para este diretório. O projeto não requer etapa de build nem dependências instaladas.

## Estrutura

```text
├── index.html
├── agendamento.html
├── assets/
│   ├── brand/             # Assinaturas, símbolos e favicon oficiais
│   ├── fonts/             # Arquivos locais da família Jost e licença
│   └── images/            # Imagens do projeto
├── css/                   # Tokens, componentes, movimento, páginas e responsividade
├── js/                    # Navegação, animações, formulário e análise
├── integrations/
│   └── google-calendar/   # Integração opcional com Google Apps Script
├── BOOKING_FLOW.md        # Fluxo e limites atuais do agendamento
└── DESIGN_SYSTEM.md       # Identidade visual, componentes e movimento
```

## Agendamento e integrações

- O calendário recebe uma **data de preferência**; atualmente não consulta nem bloqueia horários reais.
- A solicitação é enviada pelo WhatsApp e depende de confirmação manual da Renally.
- `js/site-config.js` concentra configurações públicas opcionais. `calendarAvailabilityEndpoint` e `ga4MeasurementId` estão vazios por padrão.
- Para configurar disponibilidade do Google Calendar, consulte `BOOKING_FLOW.md` e `integrations/README.md`.
- O envio pelo WhatsApp não significa que o agendamento foi confirmado. A página não salva os dados em um banco.

## Tecnologias

HTML, CSS e JavaScript sem framework ou processo de compilação. Fontes, ícones e identidade visual são servidos a partir de `assets/`.
