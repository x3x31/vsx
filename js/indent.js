/**
 * Descobre como um arquivo é indentado (tabulação ou espaços, e quantos),
 * para que o Enter continue a indentação do jeito que o arquivo já usa.
 * Sem indentação no arquivo, o padrão é 2 espaços.
 */
export const DEFAULT_INDENT = Object.freeze({ tabs: false, unit: 2 });

export function detectIndent(text) {
  const lines = String(text ?? "").split(/\r?\n/);
  let tabLines = 0;
  let spaceLines = 0;
  const steps = new Map();
  let previous = 0;

  for (const line of lines) {
    if (!line.trim()) continue;
    const lead = /^[ \t]*/.exec(line)[0];
    if (lead.startsWith("\t")) {
      tabLines++;
      continue;
    }
    // " * " de comentários em bloco não conta como indentação.
    if (/^ +\*/.test(line)) continue;
    const width = lead.length;
    if (width > 0) spaceLines++;
    const step = Math.abs(width - previous);
    if (step >= 2 && step <= 8) steps.set(step, (steps.get(step) || 0) + 1);
    previous = width;
  }

  if (!tabLines && !spaceLines) return { ...DEFAULT_INDENT };
  if (tabLines > spaceLines) return { tabs: true, unit: 2 };

  let unit = DEFAULT_INDENT.unit;
  let best = 0;
  for (const [step, count] of steps) {
    if (count > best || (count === best && step < unit)) {
      unit = step;
      best = count;
    }
  }
  return { tabs: false, unit };
}

/** Há alguma tabulação no texto? (No celular, muda o jeito de digitar.) */
export function hasTabs(text) {
  return String(text ?? "").includes("\t");
}
