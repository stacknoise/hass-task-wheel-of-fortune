/** Datums- und Zeitwerte zwischen Leitung (ISO-Text) und Eingabefeldern; reine Funktionen. */

import { DATE_LENGTH } from '../constants/index.ts';

const PAD_LENGTH = 2;
const PAD_CHAR = '0';

/** Der Kalendertag eines ISO-Zeitpunkts oder Datums (`2026-11-03T12:00:00+00:00` ⇒ `2026-11-03`). */
export function dayOf(iso: string): string {
  return iso.slice(0, DATE_LENGTH);
}

function pad(value: number): string {
  return String(value).padStart(PAD_LENGTH, PAD_CHAR);
}

/** Zeitpunkt der Leitung als Wert eines `datetime-local`-Felds in der Ortszeit des Browsers. */
export function localInput(iso: string): string {
  const moment = new Date(iso);
  if (Number.isNaN(moment.getTime())) {
    return '';
  }
  const date = `${String(moment.getFullYear())}-${pad(moment.getMonth() + 1)}-${pad(moment.getDate())}`;
  return `${date}T${pad(moment.getHours())}:${pad(moment.getMinutes())}`;
}

/** Wert eines `datetime-local`-Felds als Zeitpunkt mit Zeitzone (UTC); leer, wenn ungültig. */
export function fromLocalInput(value: string): string {
  const moment = new Date(value);
  return Number.isNaN(moment.getTime()) ? '' : moment.toISOString();
}

const MS_PER_DAY = 86_400_000;
const WEEK_LENGTH = 7;
const SUNDAY_JS = 0;

/** Der Kalendertag `days` Tage nach (oder vor) `day` (`JJJJ-MM-TT`), unabhängig von Zeitzone und Sommerzeit. */
export function addDays(day: string, days: number): string {
  return dayOf(new Date(Date.parse(`${day}T00:00:00Z`) + days * MS_PER_DAY).toISOString());
}

/** Montag der Woche von `day` (`JJJJ-MM-TT`). */
export function mondayOf(day: string): string {
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  return addDays(day, -((weekday === SUNDAY_JS ? WEEK_LENGTH : weekday) - 1));
}
