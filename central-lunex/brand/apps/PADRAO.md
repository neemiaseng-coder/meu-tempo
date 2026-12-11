# Padrão oficial de ícones dos apps LUNEX (aprovado em 11/12/2026)

Todo app desenvolvido pela plataforma LUNEX usa este modelo de ícone:

- Fundo branco, quadrado.
- **Desenho do app** no centro, em degradê roxo → azul → ciano (#8A46F5 → #26BAF0), cantos arredondados, traço grosso.
- **Nome do app** embaixo, em duas linhas, fonte sem serifa pesada, no **mesmo degradê** do desenho.
- **Logo oficial LUNEX** no canto superior direito: símbolo LX + palavra LUNEX (L e X azuis #4385F6, UNE #354356) + linha "SISTEMAS · TECNOLOGIA · GESTÃO" (#354356). Arquivo: `../lunex-logo-tagline.png`.

## Apps atuais
| Produto (slug) | Nome no ícone | Desenho |
|---|---|---|
| `rh` | Gestão Empresarial | 4 blocos conectados |
| `odonto` | Gestão Clínica | cruz arredondada |
| `meu-financeiro` | Minhas Finanças | 3 barras crescentes |
| `meu-tempo` | Meu Tempo | check |

## Arquivos (gerados de `fonte/<nome>.png`, 2048 px)
`<slug>-1024.png`, `-512`, `-192`, `-180` (iPhone), `-64` (favicon) e `-maskable-512.png` (arte em 80% para Android).
Usados em: ícone de instalação (manifest), aba do navegador, iPhone, notificações, login/topo do Meu Tempo, Central (Meus apps, Sistemas, Clientes) e ERP › Minha conta › Produtos LUNEX.

## Novo app
1. Criar a arte seguindo o modelo acima (desenho + nome + logo oficial com a linha de funcionalidades).
2. Enviar para aprovação do Neemias.
3. Aprovado: salvar em `fonte/`, gerar os tamanhos, incluir o slug em `APP_IMG` (central-lunex/app.js) e apontar o manifest do app para os arquivos.
