const width = 540;
const scale = 2;
const colors = {
  paper: '#f7f5ef', white: '#ffffff', ink: '#262923', muted: '#565951',
  green: '#3e502e', greenLight: '#eef3e8', wine: '#882d25', wineLight: '#f8efeb',
  yellow: '#fff4d7', blue: '#eaf2ff', line: '#e4e3d9',
};
const percent = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 });
const timestamp = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit', month: '2-digit', year: 'numeric',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'America/Sao_Paulo',
});

function ratioText(ratio) {
  return ratio === null ? '—' : percent.format(ratio);
}

function loadLogo() {
  const logo = new Image();
  return Promise.resolve(null);
}

function drawDashboard(report, logo) {
  const canvas = document.createElement('canvas');
  const sectorTop = 770;
  const metersHeight = 104;
  const sectorCardHeight = unit => 64 + unit.sectors.length * 48;
  const height = sectorTop + 36 + report.sectorUnits.reduce((sum, unit) => sum + sectorCardHeight(unit) + 10, 0) + 52;
  canvas.width = width * scale;
  canvas.height = (height + metersHeight) * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  ctx.textBaseline = 'middle';

  function box(x, y, w, h, fill, radius = 0) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function text(value, x, y, options = {}) {
    const { size = 14, weight = 400, fill = colors.ink, align = 'left', max = width - x - 12 } = options;
    ctx.font = weight + ' ' + size + 'px Inter, system-ui, sans-serif';
    ctx.fillStyle = fill;
    ctx.textAlign = align;
    ctx.fillText(String(value), x, y, Math.max(max, 1));
  }

  function bar(x, y, w, ratio, fill) {
    box(x, y, w, 5, colors.line, 2.5);
    const amount = Math.min(ratio ?? 0, 1) * w;
    if (amount > 0) box(x, y, amount, 5, fill, Math.min(2.5, amount / 2));
  }

  function freeColor(state) {
    if (state === 'short') return '#70500e';
    return state === 'full' ? colors.green : colors.wine;
  }

  box(0, 0, width, height, colors.paper);
  box(0, 0, width, 150, colors.green);
  if (logo) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(426, 28, 88, 88, 12);
    ctx.clip();
    ctx.drawImage(logo, 426, 28, 88, 88);
    ctx.restore();
  }
  text('ESCALA 5X2', 26, 32, { size: 13, weight: 700, fill: '#f6f1df' });
  text('Quadro atual', 26, 69, { size: 36, weight: 700, fill: colors.white });
  const printed = timestamp.formatToParts(report.date);
  const date = printed.filter(part => ['day', 'month', 'year'].includes(part.type)).map(part => part.value).join('/');
  const hour = printed.filter(part => ['hour', 'minute'].includes(part.type)).map(part => part.value).join(':');
  text('Impresso em ' + date + ' às ' + hour + ' · horário de Brasília', 26, 118,
    { size: 13, fill: '#f6f1df', max: 388 });

  const { overall, overallFree } = report;
  text('Preenchimento do plano 5x2', 26, 172, { size: 18, weight: 700 });
  const meters = [
    ['CLT e supervisão', overall.filled, overall.planned, overall.ratio, '', colors.green, colors.greenLight],
    ['Free', overallFree.covered, overallFree.required, overallFree.ratio, ' · ' + overallFree.label, colors.wine, colors.wineLight],
  ];
  meters.forEach(([title, filled, planned, ratio, note, color, background], index) => {
    const x = 24 + index * 252;
    box(x, 188, 240, 64, background, 12);
    text(title, x + 13, 205, { size: 13, weight: 700, fill: color });
    text(ratioText(ratio), x + 226, 205, { size: 14, weight: 700, fill: color, align: 'right', max: 82 });
    bar(x + 13, 219, 214, ratio, color);
    text(filled + ' de ' + planned + note, x + 13, 238, { size: 11, fill: colors.muted, max: 214 });
  });
  ctx.translate(0, metersHeight);
  const metrics = [
    ['Meta CLT e supervisão', overall.planned, colors.white],
    ['Preenchidas · ' + ratioText(overall.ratio), overall.filled, colors.greenLight],
    ['Vagas CLT em aberto', overall.open, colors.yellow],
    ['CLT em teste', report.trials, colors.blue],
  ];
  metrics.forEach(([label, number, fill], index) => {
    const x = 24 + (index % 2) * 252;
    const y = 167 + Math.floor(index / 2) * 69;
    box(x, y, 240, 60, fill, 12);
    text(number, x + 13, y + 22, { size: 23, weight: 700 });
    text(label, x + 13, y + 45, { size: 13, fill: colors.muted });
  });

  box(24, 310, 492, 231, colors.white, 15);
  text('Equipe necessária por dia', 40, 334, { size: 19, weight: 700 });
  text(report.scope + ' · plano 5x2 V39', 40, 357, { size: 13, fill: colors.muted });
  const maximum = Math.max(1, ...report.daily.map(day => day.clt));
  report.daily.forEach(({ label, clt, free }, index) => {
    const x = 48 + index * 66;
    const center = x + 24;
    const cltHeight = 78 * clt / maximum;
    box(x, 391, 48, 78, colors.paper, 6);
    box(x, 469 - cltHeight, 48, cltHeight, colors.green);
    text(clt, center, 466 - cltHeight - 9,
      { size: 13, weight: 700, align: 'center', max: 46 });
    text(label, center, 484, { size: 12, weight: 700, align: 'center', max: 46 });
    box(center - 12, 493, 24, 16, colors.wineLight, 4);
    text(free, center, 501, { size: 12, fill: colors.wine, align: 'center', max: 24 });
  });
  box(141, 520, 9, 9, colors.green, 2);
  text('CLT e supervisão', 156, 525, { size: 12 });
  box(280, 520, 9, 9, colors.wine, 2);
  text('Free necessários', 295, 525, { size: 12 });

  box(24, 554, 492, 202, colors.white, 15);
  text('Preenchimento por unidade', 40, 578, { size: 19, weight: 700 });
  report.units.forEach((unit, index) => {
    const x = 40 + index * 234;
    const y = 598;
    box(x, y, 226, 143, index ? colors.wineLight : colors.greenLight, 12);
    text(unit.label, x + 12, y + 21, { size: 16, weight: 700 });
    const { clt, free } = unit;
    text('CLT', x + 12, y + 48, { size: 13, weight: 700, fill: colors.green });
    text(clt.filled + '/' + clt.planned + ' · ' + ratioText(clt.ratio), x + 214, y + 48,
      { size: 13, align: 'right', max: 150 });
    bar(x + 12, y + 60, 202, clt.ratio, colors.green);
    text('Free necessários', x + 12, y + 86, { size: 13, weight: 700, fill: colors.wine });
    text(free.required, x + 214, y + 86, { size: 13, align: 'right', max: 40 });
    text(free.label, x + 12, y + 111, { size: 12, weight: 700, fill: freeColor(free.state), max: 202 });
  });

  text('Preenchimento por setor', 26, sectorTop + 12, { size: 19, weight: 700 });
  let unitTop = sectorTop + 36;
  report.sectorUnits.forEach(unit => {
    const unitHeight = sectorCardHeight(unit);
    const background = unit.label === 'Araçatuba' ? colors.wineLight : colors.greenLight;
    box(24, unitTop, 492, unitHeight, background, 15);
    text(unit.label, 270, unitTop + 21, { size: 16, weight: 700, align: 'center', max: 450 });
    for (const [label, x] of [['Setor', 112], ['CLT', 270], ['Free', 428]]) {
      text(label, x, unitTop + 45, { size: 12, weight: 700, fill: colors.muted, align: 'center', max: 142 });
    }
    unit.sectors.forEach((sector, index) => {
      const y = unitTop + 57 + index * 48;
      box(42, y, 456, 1, colors.line);
      text(sector.label, 112, y + 25, { size: 15, weight: 700, align: 'center', max: 142 });
      const { clt, free } = sector;
      text(clt.filled + ' de ' + clt.planned + ' · ' + ratioText(clt.ratio), 270, y + 25,
        { size: 14, weight: 700, fill: colors.green, align: 'center', max: 142 });
      text('Necessários ' + free.required, 428, y + 17,
        { size: 13, fill: colors.muted, align: 'center', max: 142 });
      text(free.label, 428, y + 34,
        { size: 13, weight: 700, fill: freeColor(free.state), align: 'center', max: 142 });
    });
    unitTop += unitHeight + 10;
  });
  text('CLT inclui supervisão. A meta é fixa conforme o plano V39.', 26, height - 34,
    { size: 12, fill: colors.muted });
  return { canvas, date, hour };
}

export async function downloadDashboard(report) {
  const [logo] = await Promise.all([loadLogo(), document.fonts.load('700 14px Inter').catch(() => [])]);
  const { canvas, date, hour } = drawDashboard(report, logo);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('PNG indisponível.');
  await window.__save('lunex-quadro-atual-' + date.replaceAll('/', '-') + '-' + hour.replace(':', 'h') + '.png', blob);
}
