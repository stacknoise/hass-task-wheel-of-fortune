import type { AbsenceWire, PresentOnceWire } from '../types/index.ts';
/** Ausnahme-Anwesenheiten in der Abwesenheitsliste: erkennen, ablaufen lassen, Tag umschalten; reine Funktionen. */

import { PRESENT_ONCE_KIND } from '../constants/index.ts';
import { addDays } from './dates.ts';

/** Ist der Eintrag eine Ausnahme-Anwesenheit? */
export function isException(absence: AbsenceWire): absence is PresentOnceWire {
  return absence.kind === PRESENT_ONCE_KIND;
}

/** Die noch nicht abgelaufenen Ausnahmen (Ende am oder nach `today`); abgelaufene verschwinden von selbst. */
export function activeExceptions(
  absences: readonly AbsenceWire[],
  today: string,
): readonly PresentOnceWire[] {
  return absences.filter(isException).filter((item) => item.end >= today);
}

/** Neue Ausnahme für den Zeitraum `start` bis `end` (einschließlich). */
export function newException(start: string, end: string): PresentOnceWire {
  return { kind: PRESENT_ONCE_KIND, start, end };
}

/**
 * Schaltet einen Tag um: liegt er in einer Ausnahme, wird er herausgenommen (ein Zeitraum teilt
 * sich in die Reste davor und danach); sonst kommt eine Ausnahme für genau diesen Tag hinzu.
 */
export function toggleExceptionDay(
  absences: readonly AbsenceWire[],
  day: string,
): readonly AbsenceWire[] {
  const hit = absences.find(
    (absence): absence is PresentOnceWire =>
      isException(absence) && absence.start <= day && day <= absence.end,
  );
  if (hit === undefined) {
    return [...absences, newException(day, day)];
  }
  const rest: PresentOnceWire[] = [];
  if (hit.start < day) {
    rest.push(newException(hit.start, addDays(day, -1)));
  }
  if (day < hit.end) {
    rest.push(newException(addDays(day, 1), hit.end));
  }
  return [...absences.filter((absence) => absence !== hit), ...rest];
}
