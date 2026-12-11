/** Formen der Planungsvorschau auf der Leitung (KONZEPT §6.4). */

/** Abstände einer Aufgabe: Auslosungen im Lauf (0-basiert) und kleinster/größter Abstand in Auslosungen. */
export interface PlanTrackWire {
  readonly task_id: string;
  readonly every_draw: boolean;
  readonly wanted: number;
  readonly positions: readonly number[];
  readonly gap_min: number;
  readonly gap_max: number;
}

/** Hinweis zur Planung; nur `blocking` verhindert das Speichern, der Rest sind Warnungen. */
export interface PlanIssueWire {
  readonly code: string;
  readonly blocking: boolean;
  readonly params: Readonly<Record<string, number | string>>;
}

export interface PlanPreviewWire {
  readonly draws_per_run: number;
  readonly interval_hours: number;
  /** Anzahl der Aufgaben je Person, die im Rad vorkommen kann (abgeleitet aus den erlaubten Personen). */
  readonly persons: Readonly<Record<string, number>>;
  readonly planned: number;
  readonly capacity: number;
  readonly empty_draws: number;
  readonly overloaded_draws: number;
  readonly peak: number;
  readonly tracks: readonly PlanTrackWire[];
  readonly issues: readonly PlanIssueWire[];
}
