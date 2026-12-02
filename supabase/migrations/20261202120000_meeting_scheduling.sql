-- Agendamento de reuniões: horário, aviso antes, tarefa vinculada e data da última análise.
-- Somente colunas novas; nenhum dado existente é alterado.
alter table public.meetings
  add column if not exists meeting_time time,
  add column if not exists notify_before_minutes integer not null default 15
    check (notify_before_minutes between 0 and 1440),
  add column if not exists task_id uuid,
  add column if not exists analyzed_at timestamptz;

update public.meetings set analyzed_at = finalized_at where analyzed_at is null and finalized_at is not null;
