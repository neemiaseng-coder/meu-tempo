const cltRoles = ['clt', 'supervisao'];
const isClt = row => cltRoles.includes(row.role);
const isFree = row => row.role === 'freelancer';
const isFilled = row => Boolean(row.name?.trim()) && row.staffing_status !== 'open' && row.staffing_status !== 'inactive';
function staffingCounts(rows) {
  const plan = rows.filter(row => cltRoles.includes(row.planned_role));
  const planned = plan.length;
  const open = plan.filter(row => row.staffing_status === 'open').length;
  const filled = rows.filter(row => isClt(row) && isFilled(row)).length;
  return { planned, filled, open, ratio: planned ? filled / planned : null };
}

function freeCoverage(rows) {
  const sectors = new Map();
  for (const row of rows) {
    const key = row.city + '/' + row.sector;
    const sector = sectors.get(key) ?? { required: 0, available: 0 };
    if (row.planned_role === 'freelancer') sector.required++;
    if (isFree(row) && isFilled(row)) sector.available++;
    sectors.set(key, sector);
  }
  let required = 0;
  let missing = 0;
  let surplus = 0;
  for (const sector of sectors.values()) {
    required += sector.required;
    missing += Math.max(0, sector.required - sector.available);
    surplus += Math.max(0, sector.available - sector.required);
  }
  const labels = [];
  if (missing) labels.push(missing === 1 ? 'Falta 1 Free' : 'Faltam ' + missing + ' Free');
  if (surplus) labels.push('Sobra de ' + surplus + ' Free');
  const covered = required - missing;
  return { required, covered, ratio: required ? covered / required : null,
    label: labels.join(' · ') || 'Completo', state: missing ? 'short' : surplus ? 'surplus' : 'full' };
}

export { cltRoles, isClt, isFree, staffingCounts, freeCoverage };
