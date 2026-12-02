// Uma reunião aparece nos avisos desde "avisar antes" até 60 minutos depois do horário.
// Sem horário: aparece no dia da reunião. `now` em milissegundos, `today` = AAAA-MM-DD local.
export function meetingDue(meeting, now, today) {
  if (!meeting.meeting_time) return meeting.meeting_date === today;
  const [hour, minute] = meeting.meeting_time.split(':').map(Number);
  const [year, month, day] = meeting.meeting_date.split('-').map(Number);
  const start = new Date(year, month - 1, day, hour, minute).getTime();
  const before = (Number(meeting.notify_before_minutes) || 0) * 60000;
  return now >= start - before && now <= start + 3600000;
}
