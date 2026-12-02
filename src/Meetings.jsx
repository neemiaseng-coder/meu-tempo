import React, { useState } from 'react';
import { CalendarDays, Check, Plus, Sparkles, Trash2 } from 'lucide-react';

const formatDate = date => new Date(date + 'T12:00:00').toLocaleDateString('pt-BR');
const hhmm = time => (time || '').slice(0, 5);
const when = meeting => formatDate(meeting.meeting_date) + (meeting.meeting_time ? ' às ' + hhmm(meeting.meeting_time) : '');
const newDraft = date => ({ meeting_date: date, meeting_time: '', notify_before_minutes: 15, title: '', agenda: '', participants: '', discussion_notes: '', organized_notes: [], action_items: [] });
const reminders = [[0, 'No horário'], [5, '5 minutos antes'], [15, '15 minutos antes'], [30, '30 minutos antes'], [60, '1 hora antes'], [1440, '1 dia antes']];

export default function Meetings({ client, userId, today, meetings, tasks, onMeeting, onTask, initialMeetingId, mode, onDeleteMeeting }) {
  const first = initialMeetingId ? meetings.find(meeting => meeting.id === initialMeetingId) : null;
  const [draft, setDraft] = useState(() => first ? { ...first } : mode === 'start' ? newDraft(today) : null);
  const [savedNotes, setSavedNotes] = useState(first?.discussion_notes ?? '');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const heading = mode === 'history' ? 'Reuniões realizadas' : 'Reuniões';
  const sorted = [...meetings].sort((a, b) => (a.meeting_date + (a.meeting_time || '')).localeCompare(b.meeting_date + (b.meeting_time || '')));
  const upcoming = mode === 'history' ? [] : sorted.filter(meeting => meeting.meeting_date >= today && !meeting.analyzed_at && !meeting.finalized_at);
  const done = sorted.filter(meeting => !upcoming.includes(meeting)).reverse();

  function open(meeting) {
    setError(''); setNotice('');
    setDraft(meeting ? { ...meeting } : newDraft(today));
    setSavedNotes(meeting?.discussion_notes ?? '');
  }
  const change = patch => setDraft(current => ({ ...current, ...patch }));
  const analyzed = Boolean(draft?.analyzed_at || draft?.finalized_at);
  const stale = analyzed && draft.discussion_notes !== savedNotes;

  // Cria ou atualiza a tarefa da reunião para ela aparecer na agenda do dia.
  async function syncTask(meeting) {
    const existing = tasks.find(task => task.id === meeting.task_id);
    const common = {
      title: 'Reunião: ' + meeting.title, due_date: meeting.meeting_date, scheduled_date: meeting.meeting_date,
      scheduled_time: meeting.meeting_time || null,
      description: [meeting.participants && 'Participantes: ' + meeting.participants, meeting.agenda].filter(Boolean).join('\n'),
    };
    const table = client.from('tasks');
    const write = existing
      ? table.update(common).eq('id', meeting.task_id).eq('user_id', userId)
      : table.upsert({ ...common, id: meeting.task_id, user_id: userId, task_type: 'demand', status: 'pending' }, { onConflict: 'id' });
    const { data, error } = await write.select().single();
    if (error) throw error;
    onTask(data);
  }

  async function persist() {
    const { title, meeting_date, meeting_time, notify_before_minutes, agenda, participants, discussion_notes, action_items } = draft;
    if (!title.trim() || !meeting_date) throw new Error('Informe o título e a data da reunião.');
    const values = {
      title: title.trim(), meeting_date, meeting_time: meeting_time || null, notify_before_minutes: Number(notify_before_minutes),
      agenda, participants, discussion_notes, task_id: draft.task_id || crypto.randomUUID(),
    };
    if (draft.id) values.action_items = action_items;
    const table = client.from('meetings');
    const write = draft.id ? table.update(values).eq('id', draft.id).eq('user_id', userId) : table.insert({ ...values, user_id: userId });
    const { data, error } = await write.select().single();
    if (error) throw error;
    await syncTask(data);
    onMeeting(data);
    setDraft(data);
    setSavedNotes(data.discussion_notes);
    if (data.meeting_time && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {});
    return data;
  }

  async function run(job) {
    if (pending) return;
    setPending(true); setError(''); setNotice('');
    try { await job(); } catch (err) { setError(err.message); } finally { setPending(false); }
  }

  const save = event => { event.preventDefault(); run(async () => { await persist(); setNotice('Reunião salva e agendada.'); }); };

  const analyze = () => run(async () => {
    if (!draft.discussion_notes.trim()) throw new Error('Escreva primeiro o que foi discutido na reunião.');
    const saved = await persist();
    const result = await client.functions.invoke('organize-meeting', { body: { id: saved.id } });
    if (result.error) {
      const details = await result.error.context?.json?.().catch(() => null);
      throw new Error(details?.error || 'A IA está indisponível. Seu texto foi salvo.');
    }
    onMeeting(result.data);
    setDraft(result.data);
    setSavedNotes(result.data.discussion_notes);
    setNotice('Análise pronta. Defina os prazos e adicione as demandas à agenda.');
  });

  const schedule = (event, action) => {
    event.preventDefault();
    const date = new FormData(event.currentTarget).get('date');
    if (!date) return;
    run(async () => {
      const existing = tasks.find(task => task.id === action.id);
      const description = [action.details, action.owner && 'Responsável: ' + action.owner, 'Reunião: ' + draft.title].filter(Boolean).join('\n');
      const dates = { due_date: date, scheduled_date: date, description };
      const table = client.from('tasks');
      const write = existing
        ? table.update({ ...dates, title: action.title }).eq('id', action.id).eq('user_id', userId)
        : table.upsert({ ...dates, id: action.id, user_id: userId, title: action.title, task_type: 'demand', status: 'pending' }, { onConflict: 'id' });
      const { data, error } = await write.select().single();
      if (error) throw error;
      onTask(data);
      setNotice('Demanda adicionada à agenda.');
    });
  };

  const setOwner = (id, owner) => change({ action_items: draft.action_items.map(item => item.id === id ? { ...item, owner } : item) });

  const remove = () => run(async () => {
    if (!window.confirm('Excluir a reunião “' + draft.title + '”? As demandas já adicionadas à agenda continuam.')) return;
    await onDeleteMeeting(draft.id, draft.task_id);
    setDraft(null);
  });

  const item = meeting => <button type="button" key={meeting.id} className="meeting-list-item"
    aria-pressed={draft?.id === meeting.id} disabled={pending} onClick={() => open(meeting)}>
    <CalendarDays size={19}/><span><strong>{meeting.title}</strong><small>{when(meeting)}</small></span>
    <small>{meeting.analyzed_at || meeting.finalized_at ? 'Analisada' : 'Agendada'}</small>
  </button>;

  return <section className="task-panel meeting-workspace">
    <div className="panel-head">
      <div><h2>{heading}</h2><p className="muted">Agende, anote o que foi decidido e deixe a IA organizar as demandas.</p></div>
      {!draft && <button className="primary" disabled={pending} onClick={() => open()}><Plus size={17}/> Agendar reunião</button>}
    </div>
    {error && <p className="meeting-error" role="alert">{error}</p>}
    {notice && <p className="meeting-notice" role="status">{notice}</p>}
    {draft && <form className="meeting-editor" onSubmit={save}>
      <h3>{draft.id ? 'Reunião' : 'Nova reunião'}</h3>
      <fieldset disabled={pending}>
        <div className="meeting-step"><b>1</b> Quando</div>
        <div className="form-grid">
          <label>Título<input required value={draft.title} onChange={e => change({ title: e.target.value })} placeholder="Ex.: Alinhamento semanal"/></label>
          <label>Data<input required type="date" value={draft.meeting_date} onChange={e => change({ meeting_date: e.target.value })}/></label>
          <label>Horário<input type="time" value={hhmm(draft.meeting_time)} onChange={e => change({ meeting_time: e.target.value })}/></label>
          <label>Avisar<select value={draft.notify_before_minutes} onChange={e => change({ notify_before_minutes: e.target.value })}>
            {reminders.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select></label>
          <label>Participantes<input value={draft.participants} onChange={e => change({ participants: e.target.value })}/></label>
          <label>Pauta<input value={draft.agenda} onChange={e => change({ agenda: e.target.value })}/></label>
        </div>
        <div className="meeting-step"><b>2</b> O que foi discutido</div>
        <label className="sr-only" htmlFor="meeting-notes">Informações discutidas</label>
        <textarea id="meeting-notes" rows={10} maxLength={24000} value={draft.discussion_notes}
          onChange={e => change({ discussion_notes: e.target.value })}
          placeholder="Escreva livremente: o que precisa ser feito, alinhamentos, decisões, quem vai fazer cada coisa…"/>
        <div className="meeting-buttons">
          <button className="secondary" type="button" onClick={() => setDraft(null)}>Fechar</button>
          {draft.id && <button className="secondary" type="button" onClick={remove}><Trash2 size={15}/> Excluir</button>}
          <button className="secondary" type="submit">Salvar e agendar</button>
          <button className="primary" type="button" onClick={analyze}><Sparkles size={16}/> {analyzed ? 'Reanalisar com IA' : 'Analisar com IA'}</button>
        </div>
        {stale && <p className="muted">O texto mudou depois da última análise. Use “Reanalisar com IA” para gerar tudo de novo.</p>}
      </fieldset>
      {pending && <p role="status">Processando…</p>}
      {analyzed && <div className="meeting-analysis">
        <div className="meeting-step"><b>3</b> Contexto e decisões</div>
        {(draft.organized_notes || []).map((topic, index) => <div className="meeting-topic" key={index}>
          <h4>{topic.title}</h4>
          {topic.context && <p>{topic.context}</p>}
          <ul>{(topic.points || []).map((point, i) => <li key={i}>{point}</li>)}</ul>
        </div>)}
        <div className="meeting-step"><b>4</b> Demandas e responsáveis</div>
        {!draft.action_items?.length && <p className="muted">Nenhuma demanda identificada.</p>}
        {(draft.action_items || []).map(action => {
          const task = tasks.find(entry => entry.id === action.id);
          return <div className="meeting-action" key={action.id}>
            <div><strong>{action.title}</strong>{action.details && <p>{action.details}</p>}
              {task?.due_date && <small><Check size={14}/> Na agenda para {formatDate(task.due_date)}</small>}
            </div>
            <label>Responsável<input value={action.owner || ''} onChange={e => setOwner(action.id, e.target.value)} placeholder="Quem vai fazer"/></label>
            <form onSubmit={e => schedule(e, action)}>
              <label>Prazo<input name="date" type="date" required defaultValue={task?.due_date ?? ''}/></label>
              <button className="secondary" disabled={pending}>{task ? 'Atualizar' : 'Adicionar à agenda'}</button>
            </form>
          </div>;
        })}
        {Boolean(draft.action_items?.length) && <p className="muted">Se alterar o responsável, toque em “Salvar e agendar” para guardar.</p>}
      </div>}
    </form>}
    {!draft && !meetings.length && <div className="empty">Nenhuma reunião cadastrada.</div>}
    {!draft && <>
      {Boolean(upcoming.length) && <><h4 className="meeting-group">Próximas</h4><div className="meeting-history">{upcoming.map(item)}</div></>}
      {Boolean(done.length) && <><h4 className="meeting-group">{mode === 'history' ? 'Realizadas' : 'Anteriores'}</h4><div className="meeting-history">{done.map(item)}</div></>}
    </>}
  </section>;
}
