import type { AbsenceWire } from '../types/index.ts';
import { describe, expect, it } from 'vitest';

import { addDays, mondayOf } from './dates.ts';
import { activeExceptions, isException, newException, toggleExceptionDay } from './exceptions.ts';

const FRIDAYS: AbsenceWire = { kind: 'weekly_days', weekdays: [4] };

describe('Ausnahme-Anwesenheit', () => {
  it('rechnet Tage und Wochenanfang ohne Zeitzonen-Fehler', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-29', -1)).toBe('2026-03-28');
    expect(mondayOf('2026-12-10')).toBe('2026-12-07');
    expect(mondayOf('2026-12-13')).toBe('2026-12-07');
    expect(mondayOf('2026-12-07')).toBe('2026-12-07');
  });

  it('erkennt Ausnahmen und blendet abgelaufene aus', () => {
    const old = newException('2026-12-01', '2026-12-02');
    const running = newException('2026-12-09', '2026-12-10');
    expect(isException(FRIDAYS)).toBe(false);
    expect(isException(old)).toBe(true);
    expect(activeExceptions([FRIDAYS, old, running], '2026-12-10')).toEqual([running]);
  });

  it('Tag antippen: hinzufügen, entfernen, Zeitraum teilen', () => {
    const added = toggleExceptionDay([FRIDAYS], '2026-12-18');
    expect(added).toEqual([FRIDAYS, newException('2026-12-18', '2026-12-18')]);
    expect(toggleExceptionDay(added, '2026-12-18')).toEqual([FRIDAYS]);

    const range = [newException('2026-12-17', '2026-12-19')];
    expect(toggleExceptionDay(range, '2026-12-18')).toEqual([
      newException('2026-12-17', '2026-12-17'),
      newException('2026-12-19', '2026-12-19'),
    ]);
    expect(toggleExceptionDay(range, '2026-12-17')).toEqual([
      newException('2026-12-18', '2026-12-19'),
    ]);
    expect(toggleExceptionDay(range, '2026-12-19')).toEqual([
      newException('2026-12-17', '2026-12-18'),
    ]);
  });
});
