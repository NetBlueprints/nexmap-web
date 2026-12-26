import { describe, expect, it } from 'vitest';
import { csvInert, parseCsv } from './csv';
import { csvCell } from '@/io/export/csvExport';

/** What a spreadsheet makes of a line when it splits at `;`, tabs or commas. */
const cells = (line: string) =>
  [';', '\t', ','].flatMap((by) => {
    const { headers, rows } = parseCsv(`a${by}b${by}c${by}d${by}e${by}f\n${line}`);
    return rows.flatMap((r) => headers.map((h) => r[h]!));
  });

describe('csvInert', () => {
  it('leaves no cell that begins a formula, however the line is split', () => {
    for (const bad of ['=1+1', 'x;=1+1;', 'x;"=1+1";', 'x; =1+1', 'x\t@SUM(A1)', 'x\n=1+1', 'x;\n"+1+1', '-1+1;=2', 'x;-cmd|a', 'x\n- cmd|a'])
      for (const cell of cells(`core,switch,${csvCell(bad)},model`)) expect(cell, bad).not.toMatch(/^["\s]*(=|@|[+-](?! ))/);
    expect(csvInert('x\n- cmd|a')).toBe("x\n'- cmd|a");
  });
  it('leaves ordinary text alone', () => {
    for (const fine of ['a; b', 'Rack 3; shelf 2', 'to do:\n- label it\n- test it', 'a = b', 'me@example.org; you@example.org', 'x-1;y-2'])
      expect(csvInert(fine)).toBe(fine);
  });
});
