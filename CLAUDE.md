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
- `tempo`: Meu Tempo (migração em andamento)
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
- O app Meu Tempo ainda usa o projeto antigo (`VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`). Antes de virar: sincronizar o que for lançado depois de 10/12 20:40 e conferir as contagens.

## Próximos passos
1. Sincronização final: `select central.tempo_sync_from_legacy();` no Core (lê o projeto antigo via função `tmp_export_tempo` protegida por token e espelha tudo em `tempo.*`). **Nunca rodar depois da virada** (apagaria dados novos do Core); após a virada, remover a função e a `central.legacy_sync_config`.
2. Em Settings › API › Exposed schemas, o usuário precisa adicionar `tempo`, `rh` e `odonto` (feito manualmente no painel).
3. (Pronto no ramo `virada-core`, aguardando o passo 2) Ajustar o front-end do Meu Tempo (`src/main.jsx`) para apontar para o Core: trocar as variáveis `VITE_SUPABASE_*` (inclusive no workflow do GitHub Pages) e criar o client com `db: { schema: 'tempo' }`. Testar login e dados dos 2 usuários.
4. Pausar o projeto Meu-Tempo depois de validar.
5. (FEITO 10/12) Central LUNEX nova em `central-lunex/index.html` (https://neemiaseng-coder.github.io/meu-tempo/central-lunex/): login/cadastro único, Meus apps (cartões com liberado/bloqueado e link), e para admin: Clientes (liberar sistema completo ou módulos, tipo Cortesia/Pago/Assinatura/Teste, validade, vincular/remover logins, anotações) e Sistemas (nome, descrição, link, situação, ícone, cor, módulos). Painel antigo preservado em `central-lunex/gestao.html` (planos, assinaturas, recebíveis, atualizações, suporte). Links dos apps em `central.product_links` (environment = production). `lunex_my_access()` vincula a conta ao cliente com o mesmo e-mail (`central.link_my_customer`).
6. LUNEX RH: levar o sistema de recrutamento (hoje um artifact no Claude) para o schema `rh`, com `customer_id` e `central.has_access('rh','recrutamento')` no RLS.
7. LUNEX Odonto (para a clínica da Anelisa) no schema `odonto`, no mesmo padrão.
8. Antes de vender: ligar a proteção contra senhas vazadas (Auth) e planejar o Supabase Pro (o plano gratuito pausa por inatividade e não tem backup).

## Repositórios (GitHub: neemiaseng-coder)
- `meu-tempo`: Meu Tempo (`src/`) + painel da Central (`central-lunex/`), que já aponta para o Core
- `teste-tarefas1`: Meu Financeiro (já usa o Core)
- `central-aplicativos`: **não existe** no GitHub
