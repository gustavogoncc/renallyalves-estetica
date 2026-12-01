# Design system — Renally Alves | Estética

## Direção criativa

Uma experiência editorial, tátil e acolhedora. O premium vem da escala e do contraste: títulos serifados expressivos ao lado da Jost da marca, composições assimétricas, molduras finas, halos inspirados no símbolo e superfícies de oliva, creme e sálvia. O movimento deve criar profundidade sem competir com os serviços ou com a leitura.

A landing abre com uma tela de assinatura contendo o slogan, que entra em fade-in. Ao rolar, o slogan se afasta e o hero funcional se abre do centro para as laterais, como uma íris. A mudança é acionada pelo scroll, sem travar a rolagem ou criar uma tela introdutória obrigatória.

A fotografia atual de Renally foi retirada da página por não ter tratamento e enquadramento adequados para protagonismo. O arquivo original permanece em `assets/images/renally-portrait.jpeg`; a seção domiciliar usa por enquanto uma composição gráfica com o símbolo oficial.

## Identidade e superfície

| Token | Valor | Uso |
| --- | --- | --- |
| `--color-olive` | `#535C43` | superfícies de marca e ações |
| `--color-olive-deep` | `#3B4230` | hero, texto forte e CTA |
| `--color-sage` | `#7A8466` | apoio e informações secundárias |
| `--color-cream` | `#F2EFE6` | base clara da marca |
| `--color-clay` | `#B08A74` | acento pontual e linhas de destaque |
| `--color-cream-light` | `#FBF9F3` | superfície editorial clara |
| `--color-sage-wash` | `#E7E8DD` | fundos tonais de apoio |
| `--color-clay-wash` | `#E9DDD3` | detalhe quente sutil |

Arquivos oficiais de marca permanecem intactos. Cores adicionais são tons de superfície derivados da identidade, usados para separar conteúdo sem inventar uma segunda paleta.

## Tipografia

- **Jost Light 300:** títulos sans de grande escala e leitura contemporânea.
- **Jost Regular 400:** corpo e navegação.
- **Jost Medium 500:** etiquetas, ênfase e ações.
- **Serif editorial do sistema:** títulos de seção, preços e frases destacadas. Pilha local para não depender de fontes remotas.

## Escalas e geometria

- **Tipo:** `--type-display`, `--type-heading-xl`, `--type-heading-lg`, `--type-heading-md`, `--type-body-lg`, `--type-body`, `--type-caption`.
- **Espaço:** `--space-1` a `--space-8`, com `--page-gutter` responsivo.
- **Geometria:** `--content-width`, `--hero-width`, `--perspective-scene`, molduras retas e círculos de órbita como grafismo recorrente.
- **Profundidade:** gradientes tonais, halos suaves e sombras amplas de baixo contraste; reservar bordas e efeitos 3D para elementos de destaque.

## Componentes e hierarquia

- **Hero:** fundo oliva em camadas, título dominante, ação primária e símbolo oficial em uma esfera editorial 3D.
- **Catálogo:** grupos individuais em superfícies claras distintas; cada procedimento combina ícone, nome e preço com leitura rápida.
- **Combos:** quatro painéis editoriais numerados; o Oliva Premium recebe o destaque de cor, com ícones dos procedimentos incluídos.
- **Atendimento domiciliar:** assinatura gráfica com o símbolo, órbitas e informações sobre a visita; substituir por retrato quando houver fotografia profissional adequada.
- **Agendamento:** CTA final conectado ao WhatsApp até a disponibilidade de uma agenda online real.
- **Dúvidas:** `details.faq-item` acessível e compacto.

## Movimento e acessibilidade

- Entradas progressivas com `IntersectionObserver`, deslocamento curto e desfoque suave; grupos recebem atraso breve.
- Órbitas e etiquetas do hero têm movimento lento; cards ganham elevação leve ao passar o ponteiro.
- Inclinação 3D só em dispositivos com ponteiro fino.
- `prefers-reduced-motion` desativa animação, tilt e transições.
- Sem WebGL, dependências externas ou imagens fictícias.

## Conteúdo

Não alterar procedimentos nem valores sem confirmação. Não afirmar economia em combos sem validar a relação de preço; listar somente o valor informado e os itens incluídos. Não preencher durações, horários, taxas ou disponibilidade por estimativa.
