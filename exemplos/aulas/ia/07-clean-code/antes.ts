// ANTES: tudo numa função só
export function rel(d: string) {
  const r = [];
  for (const l of d.split("\n")) {
    const p = l.split(";");
    let s = 0;
    for (let i = 1; i < p.length; i++) {
      s += Number(p[i]);
    }
    const m = s / (p.length - 1);
    let x = "recuperação";
    if (m >= 6) x = "aprovado";
    const t = m.toFixed(1);
    r.push(`${p[0]}: ${t} (${x})`);
  }
  return r.join("\n");
}
