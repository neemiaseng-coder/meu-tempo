# LUNEX — Contexto do projeto (passagem do chat para o Claude Code)

Responda em português do Brasil, de forma técnica, objetiva e curta. Execute em vez de só explicar.
Preserve dados e funcionalidades. Diferencie o que foi solicitado, implementado e testado.
Interface moderna, minimalista, com cara de sistema de grande empresa (cartões, ícones), boa no computador e no celular.

## Objetivo
Ecossistema LUNEX: uma Central de Aplicativos que administra vários sistemas e libera acesso por cliente e por módulo (venda avulsa ou combo).

## Supabase (plano gratuito, máximo 2 projetos ativos)
| Projeto | ID | Papel |
|---|---|---|
| Meu-Financeiro | yzlvpbaobgermogwuypx | **LUNEX Core**: Central + todos os sistemas |
| Meu-Tempo | jdkguhxkujaxtuxdwkqt | Origem do Meu Tempo. Será pausado após a migração (não excluir antes de validar) |
| plano-cargos-salarios-dom-belloni | kchkjnkdffdlvbsbqdne | Pausado, sem uso |

### Arquitetura do Core (um schema por sistema)
- `auth`: login único para todos os apps
- `central`: clientes, planos, assinaturas, módulos e liberações
- `public`: tabelas atuais do Meu Financeiro (**não mover agora**, o app em produção usa)
- `tempo`: Meu Tempo (em produção no Core desde 10/12/2026 22h)
- `rh`: LUNEX RH (vazio)
- `odonto`: LUNEX Odonto (vazio)

### Já implementado no `central` (10/12/2026)
- `modules`, `plan_modules`, `customer_members`, `entitlements`
- `central.is_admin()`: admin = `auth.users.raw_app_meta_data->>'lunex_role' = 'admin'`
- `central.my_customer_ids()`
- `central.has_access(produto, modulo default null, cliente default null)`: usar no RLS de todas as tabelas de todos os sistemas
- RPC `public.lunex_my_access()`: o que o usuário logado pode abrir (tela inicial da Central)
- RPC `public.lunex_access_manage(action, payload)` (só admin): `list`, `product_save`, `module_save`, `member_add`, `member_remove`, `grant`, `set_status`. Tudo registrado em `central.activity_log`
- O painel admin existente usa `public.lunex_manage` e `public.lunex_admin_overview`: **não alterar sem pedido**

### Produtos e módulos cadastrados
- `meu-tempo` (sistema completo), `meu-financeiro` (sistema completo)
- `rh`: recrutamento, equipe, folha, ponto
- `odonto`: agenda, pacientes, prontuario, financeiro (sugestão inicial, ajustável)

Regra de liberação: `entitlements.module_id` nulo = sistema inteiro liberado.

### Perfis de acesso (10/12/2026)
- **Neemias**: master/desenvolvedor (`lunex_role = admin`, `lunex_profile = master`). Acessa tudo e administra a Central.
- **Anelisa**: cliente de teste (`lunex_profile = cliente_teste`, sem `lunex_role`). Cadastrada em `central.customers` com cortesia total (`entitlements` com `source = cortesia`, sem validade) em todos os sistemas. Usar essa conta para testar acessos e funcionalidades como cliente. Ela mantém `meu_tempo_workspace = anelisa`.
- **Meu Financeiro (19.1, 10/12/2026): dados separados por grupo + compartilhamento por link.**
  - `public.finance_households` (titular, `max_members` = 3: titular + 2). Todas as tabelas `finance*` têm `household_id` (default `private.my_household()`), RLS por grupo; escrita só com `access_level` `master`/`editor`. `viewer` só lê.
  - Convites: `finance_invites` (hash do código, uso único, 7 dias). RPCs: `finance_invite_create`, `finance_invite_info` (anon), `finance_invite_accept`, `finance_sharing_list`, `finance_member_set_access`, `finance_member_remove`, `finance_invite_revoke`, `finance_bootstrap` (quem tem o produto liberado na Central e não tem grupo ganha um grupo próprio com os grupos de contas padrão).
  - App: Ajustes › Compartilhar acesso (gerar link, copiar, WhatsApp, mudar permissão, remover, cancelar convite); link `?convite=` abre cadastro/login; modo somente visualizar com aviso e bloqueio de escrita (`js/sharing.js`, `styles/sharing.css`).
  - Grupo atual: Neemias titular. Anelisa foi retirada para entrar pelo link (dados preservados). Backup antes da mudança: schema `backup_20261210`.
- Testado: com cortesia ativa ela vê só os próprios dados; com o Meu Tempo suspenso o acesso a `tempo.*` é bloqueado e os outros sistemas continuam liberados.

## Migração do Meu Tempo → schema `tempo` (DADOS COPIADOS em 10/12/2026)
- Estrutura criada em `tempo.*` com a mesma estrutura da origem + RLS: `auth.uid() = user_id` **e** `central.has_access('meu-tempo')`.
- Usuários: os mesmos 2 logins existem nos dois projetos com IDs diferentes. `user_id` mapeado pelo e-mail.
- Copiados e conferidos: `tasks` 45, `task_occurrences` 88, `vacancies` 6, `hr_processes` 4, `meetings` 3, `deadline_events` 16, `quick_records` 1 (empresa).
- Foto de perfil copiada (md5 conferido).
- Tabelas vazias na origem: `day_logs`, `task_history`, `user_settings`, `message_templates`.
- Edge Function `organize-meeting` publicada no Core com `db.schema = tempo`. Falta a chave de IA (`ANTHROPIC_API_KEY` ou `OPENAI_API_KEY`) nos Secrets do Core, cadastrada pelo usuário.
- **VIRADA FEITA em 10/12/2026 ~22h**: schemas `tempo`, `rh`, `odonto` expostos na API via `alter role authenticator set pgrst.db_schemas = 'public, graphql_public, tempo, rh, odonto'` (se mudar no painel do Supabase, manter esses schemas). Projeto antigo congelado (sem insert/update/delete para authenticated/anon), sincronização final feita e removida (`tempo_sync_from_legacy`, `legacy_sync_config`, `tmp_export_tempo`). App publicado aponta para o Core (`db.schema = tempo`).

## Próximos passos
1. (FEITO) Sincronização final e remoção da sincronização.
2. (FEITO via SQL) Schemas expostos.
3. (FEITO, publicado) Ajustar o front-end do Meu Tempo (`src/main.jsx`) para apontar para o Core: trocar as variáveis `VITE_SUPABASE_*` (inclusive no workflow do GitHub Pages) e criar o client com `db: { schema: 'tempo' }`. Testar login e dados dos 2 usuários.
4. Pausar o projeto Meu-Tempo depois que o usuário validar o app (hoje está congelado, somente leitura).
5. (FEITO 10/12) **Central LUNEX** (única; a antiga foi removida, `gestao.html` só redireciona): https://neemiaseng-coder.github.io/meu-tempo/central-lunex/ — arquivos `index.html`, `styles.css`, `app.js`, fonte Inter local (`fonts/`). Tema claro/escuro (`localStorage lunex-theme`), degradê azul→ciano, abertura LUNEX nova (também no Meu Tempo e Meu Financeiro).
   - Cliente: Meus apps. Admin: Meus apps, Clientes (liberações por sistema/módulo, tipo, validade, logins, anotações), Financeiro (recebíveis + baixa, assinaturas, planos e preços + histórico; RPC `lunex_manage`), Relatórios (7/30/90 dias, KPIs, acessos por dia/sistema/usuário, CSV; RPC `lunex_reports`), Sistemas, Atualizações (versões, itens, registrar publicação; `lunex_manage`/`lunex_workflow`), Suporte (chamados, respostas, encerrar), Auditoria (alterações com antes/depois, acessos, sessões de login, CSV).
   - Auditoria: `central.audit_log` preenchida por gatilho `zz_audit` em todas as tabelas `central.*` relevantes e em `public.finance_members/finance_invites/finance_households`.
   - Acessos: `central.access_log` via RPC `lunex_log_access(evento, produto)`; eventos `central_login`, `central_visit`, `open_app`, `app_visit` (Meu Tempo e Meu Financeiro registram ao abrir).
   - Nomes: LUNEX Meu Financeiro, LUNEX Meu Tempo, LUNEX ERP Gestão Empresarial (slug `rh`), LUNEX ERP Gestão Clínica (slug `odonto`).
6. LUNEX ERP Gestão Empresarial (slug `rh`): levar o sistema de recrutamento (hoje um artifact no Claude) para o schema `rh`, com `customer_id` e `central.has_access('rh','recrutamento')` no RLS.
7. LUNEX ERP Gestão Clínica (slug `odonto`, para a clínica da Anelisa) no schema `odonto`, no mesmo padrão.
8. Antes de vender: ligar a proteção contra senhas vazadas (Auth) e planejar o Supabase Pro (o plano gratuito pausa por inatividade e não tem backup).

## Identidade visual LUNEX (nova logo, 10/12/2026)
- Monograma LX entrelaçado em degradê roxo #9463F6 → #6C83EB → ciano #43BCF3; palavra LUNEX com L/X azul #4385F6 e UNE #354356 (tema escuro: #ECF2FA).
- Arquivos: `central-lunex/brand/` (mark 128/256/512, palavra clara/escura, logo completo, ícones 192/512, apple-touch, favicon); abertura nos apps usa `public/brand/` (Meu Tempo) e `brand/` (Meu Financeiro, repo teste-tarefas1).
- Abertura obrigatória 3,5 s (marca → L e X → LUNEX → slogan) na Central, Meu Tempo e Meu Financeiro (19.3.1, cache sw v66).
- Tema **LUNEX** dentro dos apps (padrão; os outros temas continuam disponíveis):
  - Meu Tempo: `src/lunex-theme.css` + `appearances.lunex` em `src/Appearance.jsx` (aplicado uma vez via `localStorage meu-tempo-lunex-v1-<user>`).
  - Meu Financeiro 19.4.0: `styles/lunex.css`, `THEMES.lunex`; `finance_user_preferences.theme_key` aceita `lunex` (default). Temas anteriores salvos em `backup_20261210.finance_user_preferences_theme_20261211` (Neemias `ocean`, Anelisa `lavender`).
- **Marca própria do Meu Tempo (11/12)**: cronômetro com check no degradê LUNEX (`public/icons/tempo-*.png`, `public/brand/tempo-mark-128/256.png`; gerador `lunex-brand/mktempo.py`, fora do repo). Usada no ícone instalado, favicon, login (`Login.jsx`), topo (`LunexMark` em `Appearance.jsx`) e notificações. A abertura continua LUNEX.
- Ícones dos apps instalados: `icons/lx-*.png` (LX + selo: relógio no Meu Tempo, carteira no Meu Financeiro). Gerador: `lunex-brand/mkicons.py` (fora do repo).
- **Baixar app**: Central › Meus apps tem "Baixar app" (abre o app com `?instalar=1`) e "Enviar link" (copiar, WhatsApp, compartilhar). Cada app carrega `lunex-install.js`, que mostra a instalação (Android/PC: botão nativo; iPhone: instruções do Safari). Eventos `install_app` e `install_link` em `central.access_log`.
- **Instalação (12/12)**: `lunex-install.js` (mesmo arquivo em erp/, public/, central-lunex/ e teste-tarefas1/js/) usa `beforeinstallprompt` + `navigator.getInstalledRelatedApps()` (manifests com `related_applications` webapp apontando para o próprio manifest; Meu Financeiro com `id` explícito `/teste-tarefas1/`). Se já instalado: avisa e ensina a desinstalar em Configurações › Apps (apagar o ícone no Android não desinstala). Sem prompt em 5 s: instrução manual (menu ⋮ › Instalar app). Teste `tests-erp/instalar.browser.cjs`.
- **Atenção**: a troca da abertura em 10/12 removeu `<div id="root">` do `index.html` do Meu Tempo (app em branco por ~1h). Corrigido em `b8962fb`. Ao editar o `index.html`, conferir que `#root` existe.
- **Endereços separados (10/12, 23h45)**: o Meu Tempo agora roda em `https://neemiaseng-coder.github.io/meu-tempo/app/` (manifest `scope`/`start_url` = `/meu-tempo/app/`, `id` mantido `/meu-tempo/`). A raiz `/meu-tempo/` só redireciona (`deploy/root-redirect.html`, copiado no workflow). Motivo: o escopo antigo `/meu-tempo/` incluía a Central (`/meu-tempo/central-lunex/`), e um app instalado abria o outro. `central.product_links` do Meu Tempo atualizado. Ideal futuro: Central num repositório próprio (criar repositório foi bloqueado nesta sessão).
- **Padrão oficial de ícones dos apps (aprovado 11/12/2026)**: ver `central-lunex/brand/apps/PADRAO.md`. Fundo branco, desenho do app e nome no degradê roxo→ciano, logo oficial LUNEX com "SISTEMAS · TECNOLOGIA · GESTÃO" no canto superior direito (`central-lunex/brand/lunex-logo-tagline.png`). Arquivos `central-lunex/brand/apps/<slug>-{1024,512,192,180,64,maskable-512}.png`. Aplicado: ERP (`erp/icons/app-*`), Meu Tempo (`public/icons/app-*`, `public/brand/app-mark-*` no login/topo/notificação), Meu Financeiro 19.4.1 (`icons/app-*`, sw v68), Central (`appIco()` nos cartões) e ERP › Produtos LUNEX. Gestão Clínica (`odonto`) já tem ícone.
- Cores dos cartões em `central.products.color`: Financeiro #8b5cf6, Tempo #6c83eb, RH #4385f6, Odonto #2fb3e8.

## Design System LUNEX (Central, 11/12/2026) — base também do ERP Gestão Empresarial
- **v2 (11/12, 00h, prompt corrigido pelo usuário — vale este):** fundo `#F7F8FA`, superfície `#FFF`, sutil `#F1F3F5`, borda `#EAECEF`, primário `#5548E5`/`#4338CA`/`#EEF2FF`, ciano `#38BDF8`, degradê `#6366F1→#8B5CF6`, texto `#0F1115/#4B5563/#9CA3AF`; status sucesso `#059669/#ECFDF5`, atenção `#D97706/#FFFBEB`, crítico `#DC2626/#FEF2F2`, info `#2563EB/#EFF6FF`; escuro `#0E1015/#161922/#1F2430/#262C3A/#F4F4F5/#A1A1AA/#7577F5`. Raio 24–28px cartões/gavetas, 16px inputs/subcartões, pílula botões/abas/badges. Plus Jakarta Sans + JetBrains Mono. Sidebar branca flutuante (pílula ativa `#EEF2FF`+`#5548E5`), topbar integrada (busca em pílula "Buscar ou perguntar… ⌘K", botão + Novo com menu), dock inferior flutuante no celular, folha inferior `28px`. Os tokens abaixo (v1) foram substituídos.
- Especificação do usuário: claro padrão (`#F8FAFC`/`#FFFFFF`/`#F1F5F9`), sidebar `#0F172A` 240px, primário índigo `#4F46E5`/`#4338CA`/`#EEF2FF`, ciano `#0EA5E9`; texto `#0F172A/#475569/#94A3B8`; bordas `#E2E8F0/#CBD5E1`; badges Pago/Pendente/Atrasado/Info; escuro via `[data-theme=dark]` + `.dark`. Inter (UI) + JetBrains Mono tabular (valores, datas, IDs). Raio 8px cartões / 6px controles / pílula badges. Topbar 56px (breadcrumb, busca Ctrl+K, notificações, ajuda). Mobile <768: header 56px com hambúrguer, KPIs 2x2, tabelas viram cartões (`data-label` automático), gaveta vira folha inferior com alça, barra inferior 60px (Dashboard, Apps, Financeiro, Clientes, Mais). Tablet <1024: menu vira gaveta.
- Central: `styles.css` reescrito (tokens no `:root`), `index.html` com nova casca, `app.js` com `NAV` agrupado (Geral, Operações, Financeiro, Análise, Sistema; chave `view:sub`), `go()`, busca `cmdData`, `notifications()`, `renderDashboard()` (MRR, recebido no mês com variação e sparkline, a receber, vencido; gráfico Recebido × Projeção mensal/trimestral; distribuição por sistema; alertas; últimas movimentações com filtros e paginação; Exportar CSV/PDF). Admin abre no Dashboard; cliente em Meus apps. Tema claro aplicado uma vez (`localStorage lunex-ds-v1`).
- Próximo: ERP Gestão Empresarial com esta base; 1º módulo **Gestão de Pessoas › Recrutamento e Seleção**, a partir do artifact "Recrutamento e Gestão de Pessoas" (slug `b9054d86-151b-42b9-b6a6-5acd1645f38a`), no schema `rh`.

## LUNEX ERP Gestão Empresarial (slug `rh`, 11/12/2026)
- Endereço: https://neemiaseng-coder.github.io/meu-tempo/erp/ (pasta `erp/`, copiada no workflow). Status do produto: `beta`; link em `central.product_links`.
- Base: código do artifact "Recrutamento e Gestão de Pessoas" (core/views/selecao/dashboard/agenda/entrevista/config/equipe/ponto/folha .js + CSS) **sem mudar a lógica**. `lunex-erp.js` implementa a mesma interface do artifact (`window.claude.use`): `db` → tabela `rh.docs`, `assets` → bucket privado `rh-docs` (link `#arquivo=` abre URL temporária), `downloads` → download no navegador, `sample` → Edge Function `lunex-ai` (precisa `ANTHROPIC_API_KEY` ou `OPENAI_API_KEY` nos Secrets; sem chave, o sistema copia as anotações).
- Banco: `rh.docs(customer_id, collection, id, data jsonb)`; RLS `rh.can_doc` = membro da empresa (ou admin) **e** `central.has_access('rh', módulo da coleção, empresa)` (staff→equipe, ponto→ponto, folha→folha, demais→recrutamento). Realtime ligado. RPC `public.rh_workspaces()` lista as empresas do usuário (seletor no menu se houver mais de uma). Migração: `supabase/migrations/20261211010000_rh_erp_docs.sql`.
- Empresa "Neemias Henrique (uso interno)" criada com o ERP em cortesia; Anelisa usa a empresa dela (vazia). Testado: isolamento entre as duas.
- Visual: `lunex-ds.css` (Design System v2) por cima dos CSS originais; menu: Geral (Dashboard), Gestão de Pessoas › Recrutamento e Seleção (Candidatos, Agenda, Importar e exportar), Configurações (Vagas, Empresas, Unidades, Funções, Setores). Equipe/Ponto/Folha existem no código mas não estão no menu (não estavam no menu do artifact). Mapa de Equipe (página separada no artifact) ainda não migrado.
- **Visual v3 "mais vida" (11/12)**: bloco no fim de `erp/lunex-ds.css` (v=6): fundo suave `#EEF1F8` com brilhos índigo/ciano/violeta, texto e bordas mais fortes, item ativo do menu em degradê, cabeçalhos com tom da situação; cores antigas das situações (oliva/marsala, inline `--k/--s` no `selecao.js`) trocadas por CSS `[style*="#cor"]` sem mudar a lógica.
- **Mapa de Equipe (11/12)**: `erp/mapa-de-equipe.html` (menu Gestão de Pessoas › Equipe › Mapa de Equipe) com `mapa.js`, `cobertura.js`, `quadro-png.js` e `gestao.js` do artifact **sem mudar a lógica** (o `gestao.js` responde a `/api/posicoes` usando a coleção `positions` em `rh.docs`); visual em `mapa-lunex.css`; `mapa-shell.js` (tema, busca/novo levam à página principal via `sessionStorage lx-pending`). **Plano original (11/12, 16h) é uma tela do ERP**: `erp/plano-original.html` usa a mesma casca do Mapa (menu com card LUNEX + card da empresa, topo, login), item "Plano original" em Gestão de Pessoas › Equipe (index, mapa e plano); conteúdo do artifact com CSS original **escopado em `#pl`** + `erp/plano-lunex.css` (cabeçalho da tela, abas em pílula que rolam com a página, cards DS v2, cores da marca); gerado por `tools/build-plano-original.py` a partir de `tools/plano-original.fonte.html` (única mudança de lógica: seletor das abas `#pl .pl-tabs button`); teste `tests-erp/plano.browser.cjs`. **Olhinho "Ocultar/Mostrar valores"** (`erp/plano-valores.js`: troca na tela todo valor em R$/número monetário por "R$ •••••", padrão oculto, escolha salva em `localStorage lx-plano-ocultar`; botão no topo e flutuante no celular; teste `tests-erp/plano-valores.browser.cjs`). `rh.module_of('positions')` = `equipe`. Teste: `tests-erp/mapa.browser.cjs`.
- **Cliente Pizzaria Dom Belloni** (`616fd004-4c0e-42f6-b966-8d551242c521`, e-mail rh.dombelloni@gmail.com, ERP em cortesia). As 45 posições do mapa foram copiadas do artifact para ele. Neemias é `admin` dele. Gatilho `zz_link_customer_by_email` em `auth.users`: quem criar conta com o e-mail de um cliente vira `owner` dele. O ERP abre por padrão a empresa mais recente (ou a salva em `lx-erp-ws`).
- **Foto do cliente**: `central.customers.photo_url`, bucket público `lunex-photos/<customer_id>/`, RPC `lunex_customer_photo_set`, `central.can_manage_customer()`. No ERP, clicar no avatar (titular/admin) troca a foto. `rh_workspaces` devolve `photo` e `can_manage`.
- Dados: os 286 candidatos + 7 vagas continuam no artifact. Migração pelo próprio sistema: artifact › Importar e exportar › Backup completo (JSON) → ERP › Importar e exportar (mantém ids e todos os campos). Teste: `tests-erp/erp.browser.cjs`.

## Marca do cliente, Minha conta e status de atualização (ERP, 11/12/2026)
- `erp/lunex-brand.js` + `lunex-brand.css` (index e mapa). **Marca no alto do menu** (`#lx-cbrand`: logo sem moldura, nome, frase; fundo degradê ou cor sólida conforme `central.customers.brand_style`), menu ativo/botão Novo/FAB nas cores da marca, LUNEX discreto acima do usuário, logo no topo do celular. O cartão grande no topo foi removido a pedido (11/12, 09h41). "Personalizar" (titular/admin): logo (contido em 512px, WebP, `lunex-photos`), nome, frase, 2 cores, "Usar cores do logo" (extração automática). RPC `lunex_customer_brand_set(..., p_style)`; colunas `brand_style` e `central.customers.brand_primary/brand_secondary/brand_tagline`.
- **v3 (11/12, 10h)**: bloco mostra parceria `LUNEX / logo do cliente` (marca LUNEX monocromática), nome, frase e botões **Minha conta** e **Sair**; rodapé antigo (usuário, LUNEX) e grupo Conta escondidos; no fim do menu só a barra de versão na cor da marca (`#lx-ver`). Logo limpo no navegador (`cleanLogo`: tira camadas de fundo uniformes encostadas na borda + borda suavizada, recorta; cache `localStorage lx-logo:v2:<url>`), desligável em Personalizar (`brand_logo_clean`). Topo com fundo desfocado (não sobrepõe ao rolar).
- **v4 (11/12, 10h20, vale esta)**: sem personalização de logo pelo cliente (removidos upload, `cleanLogo`, "Personalizar marca"). Menu: **card LUNEX oficial** (`#lx-lunex`: marca + palavra originais, faixa no degradê oficial) e abaixo o **card da empresa** (`#lx-cbrand`: logo como cadastrado, nome, frase, Minha conta, Sair). Titular/admin escolhe só a **Aparência**: Cor sólida, Degradê ou Padrão LUNEX (`brand_style` = solid|gradient|default, RPC `lunex_customer_style_set`).
- **Fluxo do logo**: cliente envia o logo → Neemias manda no chat → Claude tira fundo/camadas, recorta e envia para aprovação → aprovado: Claude publica em `erp/clientes/<customer_id>/logo.png` (repositório) e grava `central.customers.photo_url` + `brand_primary/brand_secondary` via SQL.
- Minha conta (botão no bloco da marca): **Minha conta** (abas Meu plano, Cobranças, Upgrade, Produtos LUNEX). RPC `lunex_my_account`; pedidos de upgrade/produto/cobrança viram chamado em `central.support_tickets` (aparecem na Central › Suporte) via `lunex_account_request`.
- **Status de atualização** (pílula no topo, ao lado da busca; ícone no celular): "Sistema atualizado" / "Em atualização" / "Nova versão · clique para atualizar". O workflow grava `erp/version.json` (commit, data, mensagem); o app confere a cada 90 s e ao voltar para a aba. "Em atualização" = release do produto `rh` em `central.releases` com status draft/testing/approved criada depois da versão publicada (RPC `lunex_update_status`).
- **11/12 18h**: abertura LUNEX do ERP só 1x por sessão (`sessionStorage lx-intro`), navegar Mapa → Dashboard não repete a abertura. Telas com `.head` (Agenda, Dashboard…) ganham cabeçalho em cartão e caixa normal (`lunex-brand.css`); Agenda: semana e linhas em cartões nas cores da marca, linha sem horário em 2 colunas. Mapa (`mapa-lunex.css` v2): cabeçalho em cartão com ícone, pílulas e botões nas cores da marca, não fica preso no topo.
- **Candidaturas por CPF (12/12)**: `G.cpfKey/G.appsOf/G.appsBadge/G.act.appsHist` (core.js). Novo candidato: CPF com 11 dígitos já cadastrado puxa nome/telefone/e-mail/cidade; se alguma candidatura está em triagem (`novo`) abre a ficha direto; senão aviso com "Ver processo atual" ou "Criar nova candidatura" (sem escolher não salva). Lista de candidatos mostra 1 card por CPF (a candidatura mais recente) com selo "N candidaturas" que abre o histórico numerado (1ª, 2ª…); ficha mostra o card "Candidaturas". Teste `tests-erp/candidaturas.browser.cjs`.
- **Importação do Equipe Já**: trazer **somente** candidaturas com etapa "Informações recebidas" (pedido do Neemias em 11/12); as demais são desconsideradas.
- **Regra de trabalho**: ao começar qualquer mudança no ERP, inserir release `testing` em `central.releases` (produto `rh`, título do que está sendo feito); depois do push, marcar `published` com `published_at`.
- Inputs fora da lógica original precisam de `data-keep` (o `core.js` converte para maiúsculas).
- Teste: `tests-erp/brand.browser.cjs`.

## Modo simples do ERP (17/12/2026, teste interno)
- Pedido do Neemias: sistema menos poluído e mais didático, para cliente leigo e uso no celular, sem perder funcionalidade. **Regra para todo o desenvolvimento novo: simples e funcional.**
- `erp/simples.js` + `erp/simples.css` (body `lx-simple`). Liga só para quem tem `auth.users.raw_app_meta_data.lunex_ui = 'simples'` (hoje só neemias.eng). Para distribuir a um cliente: gravar essa marca no usuário dele.
- Troca o **Início** (saudação, "Para fazer agora", próxima entrevista, resumo com frase e 4 números, caminho do candidato, vagas em andamento, origem, motivos) e **Candidatos/etapas** (chips com nomes simples, busca, filtro de vaga, lista com 1 botão de ação). Reaproveita as ações originais (`schedule`, `discard`, `G.primary`). Menu: Início, Agenda, Importar lista, Ajustes.
- "Ver no modo completo" (`localStorage lx-ui-off`) e botão flutuante "Voltar ao modo simples". Nomes simples: Novos, Entrevista marcada, Esperando decisão, Em teste, Contratados, Banco de free, Não seguiram.
- **18/12: ficha do candidato e Agenda** no modo simples. Ficha: cabeçalho (nome, vaga, etiquetas de etapa/idade/experiência), cartão **"O que fazer agora"** com a ação principal da etapa e as demais como botões menores (agendar, começar entrevista, lembrar no WhatsApp, mudar/desmarcar, decidir, contratar, não vai seguir, motivo, voltar para Novos, adicionar à equipe), Contato (Ligar/WhatsApp), Sobre a candidatura, Experiência (mantém `#cd-exp-txt` e `G.autoExp`), Entrevista (nota, relato, DISC recolhido), outras candidaturas, Documentos (mesmo `#doc-up` + `after` original) e "O que já aconteceu" (5 últimos + ver tudo). Agenda: semana em cartões (`agDay/agWeek/agToday`), entrevistas do dia com Começar/Mudar/WhatsApp, "Ficaram para trás", "Feitas neste dia", "Esperando sua decisão", atalho para Novos. Nada da lógica original mudou.
- Teste: `tests-erp/simples.browser.cjs` (prints: `_shots.cjs` com `_mock.cjs`). No container de nuvem: `ln -s /opt/node-tools/node_modules/playwright /home/claude/teste-tarefas1/node_modules/playwright` antes de rodar.

## Tela de acesso padrão LUNEX (17/12/2026)
- Pedido (vídeo de referência): sem abas Entrar/Cadastrar, Google e Apple primeiro, e-mail vira botão "Continuar com e-mail" (abre o formulário original), menos texto e sem caixa, arte no topo (céu/montanhas no degradê LUNEX + marca), rodapé com Política de privacidade e Termos de uso, etiqueta "Último acesso" (`localStorage lunex-last-login`).
- `central-lunex/access/lunex-access.js` + `.css` (`LunexAccess.mount({root, box, form, app, tagline, url, key, sb, extras, hide, footIn, legal})`): usado na Central, no ERP e no Meu Financeiro (cópia em `teste-tarefas1/access/`, manter igual). Meu Tempo: mesmo visual em `src/Login.jsx` (importa o CSS).
- Google/Apple só aparecem se estiverem ligados no Supabase (lê `/auth/v1/settings`). Hoje: desligados. Para ligar: Supabase › Authentication › Providers (Google precisa de Client ID/Secret do Google Cloud; Apple precisa de conta Apple Developer) e incluir os endereços dos apps em Redirect URLs.
- Páginas: `central-lunex/privacidade.html` e `central-lunex/termos.html` (versão inicial, revisar).

## Trocar de conta na Central (15/12/2026)
- A Central e os apps (ERP, Meu Tempo) compartilham a sessão no mesmo domínio. Logado como cliente (ex.: rh.dombelloni), a Central manda direto para o app. Para entrar como admin: `central-lunex/?trocar=1` (sai da conta atual e mostra o login).

## Primeiro acesso e redefinir senha (Central, 11/12/2026)
- Central › Clientes › ficha: botão "Primeiro acesso / redefinir senha" (e-mail principal) e "Redefinir senha" em cada login. Abre diálogo: **Gerar link** (copiar/WhatsApp) ou **Enviar por e-mail**.
- Edge Function `lunex-admin-auth` (só `lunex_role = admin`): `generateLink` invite (cria a conta; o gatilho `zz_link_customer_by_email` vincula ao cliente) ou recovery (se já existe); devolve `central-lunex/?acesso=invite|recovery#t=<hashed_token>`. Canal e-mail: `inviteUserByEmail` / `resetPasswordForEmail` (limite de envio do Supabase gratuito). Registra em `central.activity_log` via `public.lunex_auth_log` (só service_role).
- Central: `?acesso=` + `#t=` → `verifyOtp` → tela "Crie sua senha"/"Redefinir senha" (`updateUser`), evento `password_set` em `access_log`. Login tem "Esqueci minha senha". Ninguém digita ou vê a senha do cliente.

## Meu Financeiro 19.3 (convites)
- Link de convite sem limite de uso e sem validade (até desativar). Quem entra pelo link cria conta e fica `pending`; o titular libera (`finance_member_approve`), recusa/bloqueia ou remove. Só membros `active` contam para acesso e limite.
- RPC `finance_my_membership` informa o status ao app; "Grupos de contas" fica recolhido.

## Repositórios (GitHub: neemiaseng-coder)
- `meu-tempo`: Meu Tempo (`src/`) + painel da Central (`central-lunex/`), que já aponta para o Core
- `teste-tarefas1`: Meu Financeiro (já usa o Core)
- `central-aplicativos`: **não existe** no GitHub
