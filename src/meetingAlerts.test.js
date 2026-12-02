import test from 'node:test';
import assert from 'node:assert/strict';
import { meetingDue } from './meetingAlerts.js';

const at = (h, m) => new Date(2026, 11, 2, h, m).getTime();
const meeting = { meeting_date: '2026-12-02', meeting_time: '14:00:00', notify_before_minutes: 15 };

test('avisa a partir do tempo configurado', () => {
  assert.equal(meetingDue(meeting, at(13, 44), '2026-12-02'), false);
  assert.equal(meetingDue(meeting, at(13, 45), '2026-12-02'), true);
  assert.equal(meetingDue(meeting, at(14, 30), '2026-12-02'), true);
  assert.equal(meetingDue(meeting, at(15, 1), '2026-12-02'), false);
});
test('aviso de um dia antes', () => {
  assert.equal(meetingDue({ ...meeting, notify_before_minutes: 1440 }, at(14, 0) - 86400000, '2026-12-01'), true);
});
test('sem horário vale o dia da reunião', () => {
  const m = { meeting_date: '2026-12-02', meeting_time: null };
  assert.equal(meetingDue(m, at(9, 0), '2026-12-02'), true);
  assert.equal(meetingDue(m, at(9, 0), '2026-12-03'), false);
});
