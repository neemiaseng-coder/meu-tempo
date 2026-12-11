/* LUNEX · motor de cálculo de PONTO e FOLHA (funções puras, sem tela). Tabelas 2026 (INSS, IRRF Lei 15.270/2025).
   CONFERIR com o contador a cada reajuste: todos os parâmetros ficam em LXCalc.TAB. */
(function (root) {
  'use strict';
  const r2 = n => Math.round(n * 100 + 1e-6) / 100;
  const TAB = {
    ano: 2026,
    salarioMinimo: 1621,
    inss: [[1621, .075], [2902.84, .09], [4354.27, .12], [8475.55, .14]],            // [teto da faixa, alíquota] progressivo
    irrf: [[2428.80, 0, 0], [2826.65, .075, 182.16], [3751.05, .15, 394.16], [4664.68, .225, 675.49], [Infinity, .275, 908.73]],
    dependente: 189.59, simplificado: 607.20,
    redutor: { ate: 5000, fixo: 312.89, teto: 7350, a: 978.62, b: 0.133145 },
    fgts: .08, vt: .06, tolerancia: 10,
  };
  /* ---------- datas ---------- */
  const pad = n => String(n).padStart(2, '0');
  const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
  const dim = (y, m) => new Date(y, m, 0).getDate();                                  // m = 1..12
  const dow = s => new Date(s + 'T12:00:00').getDay();                                // 0 = domingo
  const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d.getFullYear(), d.getMonth() + 1, d.getDate()); };
  const easter = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return iso(y, mo, da); };
  const feriados = y => { const p = easter(y), f = { [iso(y, 1, 1)]: 'CONFRATERNIZAÇÃO', [addDays(p, -47)]: 'CARNAVAL', [addDays(p, -2)]: 'SEXTA-FEIRA SANTA', [iso(y, 4, 21)]: 'TIRADENTES', [iso(y, 5, 1)]: 'DIA DO TRABALHO', [addDays(p, 60)]: 'CORPUS CHRISTI', [iso(y, 9, 7)]: 'INDEPENDÊNCIA', [iso(y, 10, 12)]: 'N. SRA. APARECIDA', [iso(y, 11, 2)]: 'FINADOS', [iso(y, 11, 15)]: 'PROCLAMAÇÃO DA REPÚBLICA', [iso(y, 11, 20)]: 'CONSCIÊNCIA NEGRA', [iso(y, 12, 25)]: 'NATAL' }; return f; };
  const diasDoMes = ym => { const [y, m] = ym.split('-').map(Number); return Array.from({ length: dim(y, m) }, (_, i) => iso(y, m, i + 1)); };
  /* ---------- horas ---------- */
  const mins = t => { if (!t || !/^\d{1,2}:\d{2}$/.test(t)) return null; const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const hhmm = n => { const s = n < 0 ? '-' : ''; n = Math.abs(Math.round(n)); return `${s}${pad(Math.floor(n / 60))}:${pad(n % 60)}`; };
  const jornadaMin = j => { const e = mins(j?.ent), s = mins(j?.sai); if (e == null || s == null) return 0; return Math.max(0, (s > e ? s - e : s + 1440 - e) - (+j.intervalo || 0)); };

  /* Apura um mês de ponto. staff: {days:[0..6], jornada:{ent,sai,intervalo}, bancoHoras}; reg: {dias:{data:{e1,s1,e2,s2,tipo}}} */
  function apurar(staff, reg, ym, hoje) {
    const dias = diasDoMes(ym), fer = feriados(+ym.slice(0, 4)), esp = jornadaMin(staff.jornada), trab = new Set(staff.days || [1, 2, 3, 4, 5]);
    const t = { esperado: 0, trabalhado: 0, he50: 0, he100: 0, atraso: 0, faltas: 0, faltasSemanas: 0, atestados: 0, dsrDias: 0, diasUteis: 0, trabalhados: 0, saldo: 0, linhas: [] };
    const semFalta = new Set();
    for (const d of dias) {
      const w = dow(d), feriado = fer[d] || '', rg = reg?.dias?.[d] || {}, tipo = rg.tipo || '';
      const dsr = w === 0 || !!feriado; if (dsr) t.dsrDias++; else t.diasUteis++;
      const escalado = trab.has(w) && !feriado && !['folga', 'ferias'].includes(tipo);
      const e1 = mins(rg.e1), s1 = mins(rg.s1), e2 = mins(rg.e2), s2 = mins(rg.s2);
      let w1 = 0, marcado = false;
      if (e1 != null && s1 != null) { w1 += Math.max(0, s1 - e1); marcado = true; }
      if (e2 != null && s2 != null) { w1 += Math.max(0, s2 - e2); marcado = true; }
      if (!marcado && e1 != null && s2 != null && s1 == null && e2 == null) { w1 = Math.max(0, (s2 - e1) - ((s2 - e1) > 360 ? (+staff.jornada?.intervalo || 0) : 0)); marcado = true; }
      const exp = escalado ? esp : 0; let he50 = 0, he100 = 0, atraso = 0, falta = 0, saldo = 0;
      if (tipo === 'falta') { falta = exp; t.faltas += exp ? 1 : 0; if (exp) semFalta.add(addDays(d, -((w + 6) % 7))); saldo = -exp; }
      else if (tipo === 'atestado') { t.atestados++; w1 = Math.max(w1, 0); saldo = marcado ? w1 - exp : 0; }
      else if (tipo === 'ferias') { saldo = 0; }
      else if (marcado) {
        const dif = w1 - exp;
        if (!exp) { he100 = w1; saldo = w1; }                                          // dia de folga/domingo/feriado trabalhado
        else if (Math.abs(dif) <= (TAB.tolerancia)) saldo = 0;
        else if (dif > 0) { he50 = dif; saldo = dif; } else { atraso = -dif; saldo = dif; }
        t.trabalhados++;
      } else if (exp && d < (hoje || '9999') && rg.tipo !== 'folga') { /* sem marcação em dia passado: não conta, sinaliza */ }
      t.esperado += exp; t.trabalhado += marcado ? w1 : 0; t.he50 += he50; t.he100 += he100; t.atraso += atraso; t.saldo += saldo;
      t.linhas.push({ d, w, feriado, escalado, exp, w1: marcado ? w1 : null, he50, he100, atraso, falta, saldo, tipo, vazio: escalado && !marcado && !tipo && d < (hoje || '9999') });
    }
    t.faltasSemanas = semFalta.size; return t;
  }

  /* ---------- tributos ---------- */
  const inss = base => { let v = 0, ant = 0; for (const [teto, a] of TAB.inss) { if (base > ant) v += (Math.min(base, teto) - ant) * a; ant = teto; } return r2(v); };
  function irrf(brutoTrib, inssV, dep) {
    const legal = inssV + (dep || 0) * TAB.dependente, ded = Math.max(legal, TAB.simplificado), base = Math.max(0, brutoTrib - ded);
    let imp = 0; for (const [teto, a, p] of TAB.irrf) { if (base <= teto) { imp = Math.max(0, base * a - p); break; } }
    const R = TAB.redutor; let red = 0;
    if (brutoTrib <= R.ate) red = imp; else if (brutoTrib < R.teto) red = Math.max(0, R.a - R.b * brutoTrib);
    return { base: r2(base), imposto: r2(imp), redutor: r2(Math.min(imp, red)), valor: r2(Math.max(0, imp - Math.min(imp, red))), simplificado: ded === TAB.simplificado && legal < TAB.simplificado };
  }

  /* ---------- holerite de um colaborador ---------- */
  function holerite(staff, ponto, ym, lanc, opt) {
    opt = opt || {}; const sal = +staff.salario || 0, hs = +staff.horasSemana || 44, divisor = hs * 5, vh = sal / divisor, vd = sal / 30;
    const [y, m] = ym.split('-').map(Number), n = dim(y, m); let diasPag = 30;
    if (staff.admissao && staff.admissao.slice(0, 7) === ym) { const dd = +staff.admissao.slice(8, 10); diasPag = Math.max(0, Math.min(30, 30 - dd + 1)); }
    else if (staff.admissao && staff.admissao.slice(0, 7) > ym) diasPag = 0;
    const ap = ponto ? apurar(staff, ponto, ym, opt.hoje) : null, P = [], D = [];
    const base = r2(sal / 30 * diasPag); P.push({ c: 'SALÁRIO' + (diasPag < 30 ? ` (${diasPag}/30 DIAS)` : ''), ref: diasPag + 'D', v: base });
    let he = 0;
    if (ap && !staff.bancoHoras) {
      const h50 = r2(ap.he50 / 60 * vh * 1.5), h100 = r2(ap.he100 / 60 * vh * 2);
      if (h50) P.push({ c: 'HORAS EXTRAS 50%', ref: hhmm(ap.he50), v: h50 }); if (h100) P.push({ c: 'HORAS EXTRAS 100%', ref: hhmm(ap.he100), v: h100 });
      he = h50 + h100;
      if (he && opt.dsrHE !== false && ap.diasUteis) { const dsr = r2(he / ap.diasUteis * ap.dsrDias); if (dsr) P.push({ c: 'DSR S/ HORAS EXTRAS', ref: ap.dsrDias + 'D', v: dsr }); }
    }
    (lanc || []).forEach((l, i) => { if (l.tipo === 'prov') P.push({ c: (l.desc || 'PROVENTO').toUpperCase(), ref: '', v: r2(+l.valor || 0), manual: true, i }); });
    const bruto = r2(P.reduce((a, x) => a + x.v, 0));
    let red = 0;                                                                         // faltas e atrasos reduzem a base tributável
    if (ap) {
      if (ap.faltas) { const f = r2(vd * ap.faltas); D.push({ c: 'FALTAS', ref: ap.faltas + 'D', v: f }); red += f; if (ap.faltasSemanas && opt.dsrPerdido !== false) { const dp = r2(vd * ap.faltasSemanas); D.push({ c: 'DSR S/ FALTAS', ref: ap.faltasSemanas + 'D', v: dp }); red += dp; } }
      if (ap.atraso && !staff.bancoHoras) { const a = r2(ap.atraso / 60 * vh); if (a) { D.push({ c: 'ATRASOS E SAÍDAS ANTECIPADAS', ref: hhmm(ap.atraso), v: a }); red += a; } }
    }
    const baseInss = Math.max(0, r2(bruto - red)), vInss = inss(baseInss), ir = irrf(baseInss, vInss, +staff.dependentes || 0);
    D.push({ c: 'INSS', ref: '', v: vInss }); if (ir.valor) D.push({ c: 'IRRF', ref: ir.simplificado ? 'SIMPLIF.' : '', v: ir.valor });
    if (staff.vt) { const vt = r2(Math.min(sal * TAB.vt, +staff.vtMensal || Infinity)); if (vt) D.push({ c: 'VALE-TRANSPORTE (6%)', ref: '', v: vt }); }
    (lanc || []).forEach((l, i) => { if (l.tipo === 'desc') D.push({ c: (l.desc || 'DESCONTO').toUpperCase(), ref: '', v: r2(+l.valor || 0), manual: true, i }); });
    const desc = r2(D.reduce((a, x) => a + x.v, 0)), liquido = r2(bruto - desc), fgts = r2(baseInss * TAB.fgts);
    return { ym, P, D, bruto, descontos: desc, liquido, baseInss, inss: vInss, irrf: ir, fgts, ponto: ap && { esperado: ap.esperado, trabalhado: ap.trabalhado, he50: ap.he50, he100: ap.he100, atraso: ap.atraso, faltas: ap.faltas, saldo: ap.saldo } };
  }
  const api = { TAB, r2, pad, iso, dim, dow, addDays, feriados, diasDoMes, mins, hhmm, jornadaMin, apurar, inss, irrf, holerite, easter };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LXCalc = api;
})(typeof window !== 'undefined' ? window : globalThis);
