import type { AbsenceRuleWire, AbsenceWire, PresentOnceWire } from '../types/index.ts';
import { css, html, nothing, unsafeCSS } from 'lit';
import type { TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';

import { ABSENCE_KINDS, FORM_LIMITS, FORM_TAGS } from '../constants/index.ts';
import type { AbsenceKind } from '../constants/index.ts';
import { formatShortDate } from '../i18n/format.ts';
import {
  ABSENCE_BUILDERS,
  activeExceptions,
  addDays,
  isException,
  mondayOf,
  newException,
  toggleExceptionDay,
} from '../state/index.ts';
import { emitChange, onChange } from './change.ts';
import './chip-select.ts';
import './field.ts';
import { formStyles, stackStyles } from './formStyles.ts';
import { LocalizedElement } from './localized.ts';
import { toIds, toNumbers, weekOptions, weekdayOptions } from './options.ts';
import './select.ts';
import './stepper.ts';
import { baseStyles, tokenStyles } from './styles.ts';
import './week-preview.ts';
import { defineOnce } from './define.ts';

/** Höchsthöhe der Regelliste (zwei einmalige Einträge ohne Scrollbalken); darüber scrollt sie, damit das Popup kompakt bleibt. */
const RULES_MAX_HEIGHT = '340px';

const NOON = 'T12:00:00';

type Renderer = (absence: never, index: number) => TemplateResult;

/** Liste der Abwesenheitsregeln einer Person; die Vorschau der nächsten Wochen kommt von außen (`present`). */
export class TwAbsenceEditor extends LocalizedElement {
  static override properties = {
    ...LocalizedElement.properties,
    value: { attribute: false },
    today: { type: String },
    present: { attribute: false },
    _adding: { state: true },
    _from: { state: true },
    _to: { state: true },
  };

  static override styles = [
    tokenStyles,
    baseStyles,
    formStyles,
    stackStyles,
    css`
      .rules {
        display: grid;
        gap: var(--tw-space-field);
        max-height: ${unsafeCSS(RULES_MAX_HEIGHT)};
        overflow-y: auto;
      }
      .rule {
        display: grid;
        gap: var(--tw-space-field);
        padding: var(--tw-space-s) 0;
        border-bottom: 1px solid var(--tw-color-divider);
      }
      .head {
        display: flex;
        justify-content: space-between;
        align-items: end;
        gap: var(--tw-space-s);
      }
      .exceptions {
        display: grid;
        gap: var(--tw-space-field);
        padding-top: var(--tw-space-s);
        border-top: 1px solid var(--tw-color-divider);
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: var(--tw-space-s);
      }
      .exception {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 6px 4px 12px;
        border-radius: 18px;
        background: var(--tw-color-success);
        color: var(--tw-color-on-primary);
      }
      .exception button {
        min-width: 28px;
        min-height: 28px;
        border: 0;
        background: none;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      button.plain {
        min-height: var(--tw-control-height);
        padding: 0 12px;
        border-radius: 18px;
        border: 1px solid var(--tw-color-divider);
        background: var(--tw-color-surface);
        cursor: pointer;
      }
    `,
  ];

  declare value: readonly AbsenceWire[];
  declare today: string;
  declare present: readonly boolean[];
  declare _adding: boolean;
  declare _from: string;
  declare _to: string;

  /** Eingabemaske je Art; die Tabelle ersetzt eine Verzweigung nach `kind`. */
  readonly #renderers: Readonly<Record<AbsenceKind, Renderer>> = {
    once: (absence: Extract<AbsenceWire, { kind: 'once' }>, index) => html`
      <div class="pair">
        <tw-field
          type="date"
          .label=${this.text('absence.start')}
          .value=${absence.start}
          @tw-change=${onChange<string>((start) => {
            this.replaceAt(this.value, index, { start });
          })}
        ></tw-field>
        <tw-field
          type="date"
          .label=${this.text('absence.end')}
          .value=${absence.end}
          @tw-change=${onChange<string>((end) => {
            this.replaceAt(this.value, index, { end });
          })}
        ></tw-field>
      </div>
    `,
    weekly_days: (absence: Extract<AbsenceWire, { kind: 'weekly_days' }>, index) => html`
      ${this.#weekdayChips(absence.weekdays, index)}
    `,
    week_rhythm: (absence: Extract<AbsenceWire, { kind: 'week_rhythm' }>, index) => html`
      <tw-stepper
        .label=${this.text('absence.cycle')}
        .value=${absence.cycle_weeks}
        .min=${FORM_LIMITS.rhythmCycle.min}
        .max=${FORM_LIMITS.rhythmCycle.max}
        @tw-change=${onChange<number>((cycle) => {
          this.replaceAt(this.value, index, {
            cycle_weeks: cycle,
            present_weeks: absence.present_weeks.filter((week) => week < cycle),
          });
        })}
      ></tw-stepper>
      <tw-chip-select
        .label=${this.text('absence.present_weeks')}
        .options=${weekOptions(absence.cycle_weeks, this.language)}
        .selected=${toIds(absence.present_weeks)}
        @tw-change=${onChange<string[]>((ids) => {
          this.replaceAt(this.value, index, { present_weeks: toNumbers(ids) });
        })}
      ></tw-chip-select>
      <tw-select
        .label=${this.text('absence.change_weekday')}
        .options=${weekdayOptions(this.language)}
        .value=${String(absence.change_weekday)}
        @tw-change=${onChange<string>((day) => {
          this.replaceAt(this.value, index, { change_weekday: Number(day) });
        })}
      ></tw-select>
      <tw-field
        type="date"
        .label=${this.text('absence.anchor')}
        .value=${absence.anchor}
        @tw-change=${onChange<string>((anchor) => {
          this.replaceAt(this.value, index, { anchor });
        })}
      ></tw-field>
    `,
    recurring: (absence: Extract<AbsenceWire, { kind: 'recurring' }>, index) => html`
      ${this.#weekdayChips(absence.weekdays, index)}
      <tw-stepper
        .label=${this.text('absence.interval')}
        .value=${absence.interval_weeks}
        .min=${FORM_LIMITS.recurrenceInterval.min}
        .max=${FORM_LIMITS.recurrenceInterval.max}
        @tw-change=${onChange<number>((interval) => {
          this.replaceAt(this.value, index, { interval_weeks: interval });
        })}
      ></tw-stepper>
      <div class="pair">
        <tw-field
          type="date"
          .label=${this.text('absence.recurring_start')}
          .value=${absence.start}
          @tw-change=${onChange<string>((start) => {
            this.replaceAt(this.value, index, { start });
          })}
        ></tw-field>
        <tw-field
          type="date"
          .label=${this.text('absence.recurring_end')}
          .value=${absence.end ?? ''}
          @tw-change=${onChange<string>((end) => {
            this.replaceAt(this.value, index, { end: end === '' ? null : end });
          })}
        ></tw-field>
      </div>
    `,
  };

  constructor() {
    super();
    this.value = [];
    this.today = '';
    this.present = [];
    this._adding = false;
    this._from = '';
    this._to = '';
  }

  protected override render(): TemplateResult {
    const rules = this.value.flatMap((absence, index) =>
      isException(absence) ? [] : [{ absence, index }],
    );
    return html`
      ${rules.length === 0 ? html`<p>${this.text('persons.no_absences')}</p>` : nothing}
      <div class="rules">
        ${repeat(
          rules,
          ({ index }) => index,
          ({ absence, index }) => this.#rule(absence, index),
        )}
      </div>
      <div class="actions">
        <button
          type="button"
          class="plain"
          @click=${() => {
            this.#set([...this.value, ABSENCE_BUILDERS.once(this.today)]);
          }}
        >
          ${this.text('absence.add')}
        </button>
      </div>
      ${this.#exceptions()} ${this.#preview()}
    `;
  }

  #preview(): TemplateResult {
    const start = this.today === '' ? '' : mondayOf(this.today);
    const exceptions = activeExceptions(this.value, this.today);
    return html`
      <tw-week-preview
        .language=${this.language}
        .present=${this.present}
        .start=${start}
        .exceptions=${this.present.map((_, index) =>
          exceptions.some((item) => this.#covers(item, addDays(start, index))),
        )}
        .tappable=${start !== ''}
        .min=${this.today}
        @tw-change=${onChange<string>((day) => {
          this.#set(toggleExceptionDay(this.value, day));
        })}
      ></tw-week-preview>
      ${
        exceptions.length === 0 && start !== ''
          ? html`<span class="muted">${this.text('exception.tip')}</span>`
          : nothing
      }
    `;
  }

  #covers(item: PresentOnceWire, day: string): boolean {
    return item.start <= day && day <= item.end;
  }

  /** Bereich „Ausnahmen“: Chips für einzelne Tage oder Zeiträume plus Eingabe eines Zeitraums. */
  #exceptions(): TemplateResult {
    const exceptions = activeExceptions(this.value, this.today);
    return html`
      <div class="exceptions">
        <span class="label">${this.text('exception.title')}</span>
        ${
          exceptions.length > 0
            ? html`<div class="chips">${exceptions.map((item) => this.#exceptionChip(item))}</div>`
            : html`<span class="muted">${this.text('exception.none')}</span>`
        }
        ${this._adding ? this.#exceptionForm() : this.#addExceptionButton()}
      </div>
    `;
  }

  #label(day: string): string {
    return formatShortDate(`${day}${NOON}`, this.language);
  }

  #exceptionChip(item: PresentOnceWire): TemplateResult {
    const range =
      item.start === item.end
        ? this.#label(item.start)
        : `${this.#label(item.start)} – ${this.#label(item.end)}`;
    return html`<span class="exception"
      >${range}<button
        type="button"
        aria-label=${this.text('form.remove')}
        @click=${() => {
          this.#set(this.value.filter((entry) => entry !== item));
        }}
      >
        ×
      </button></span
    >`;
  }

  #addExceptionButton(): TemplateResult {
    return html`<div class="actions">
      <button
        type="button"
        class="plain"
        @click=${() => {
          this._from = this.today;
          this._to = this.today;
          this._adding = true;
        }}
      >
        ${this.text('exception.add')}
      </button>
    </div>`;
  }

  #exceptionForm(): TemplateResult {
    return html`
      <div class="pair">
        <tw-field
          type="date"
          .label=${this.text('absence.start')}
          .value=${this._from}
          .min=${this.today}
          @tw-change=${onChange<string>((from) => {
            this._from = from;
            this._to = this._to < from ? from : this._to;
          })}
        ></tw-field>
        <tw-field
          type="date"
          .label=${this.text('absence.end')}
          .value=${this._to}
          .min=${this._from === '' ? this.today : this._from}
          @tw-change=${onChange<string>((to) => {
            this._to = to;
          })}
        ></tw-field>
      </div>
      <div class="actions">
        <button
          type="button"
          class="plain"
          ?disabled=${this._from === '' || this._from < this.today || this._to < this._from}
          @click=${() => {
            this.#set([...this.value, newException(this._from, this._to)]);
            this._adding = false;
          }}
        >
          ${this.text('exception.apply')}
        </button>
        <button
          type="button"
          class="plain"
          @click=${() => {
            this._adding = false;
          }}
        >
          ${this.text('form.cancel')}
        </button>
      </div>
    `;
  }

  #rule(absence: AbsenceRuleWire, index: number): TemplateResult {
    return html`
      <div class="rule">
        <div class="head">
          <tw-select
            .label=${this.text('persons.absences')}
            .options=${this.#kindOptions()}
            .value=${absence.kind}
            @tw-change=${onChange<AbsenceKind>((kind) => {
              this.#set(
                this.value.map((entry, at) =>
                  at === index ? ABSENCE_BUILDERS[kind](this.today) : entry,
                ),
              );
            })}
          ></tw-select>
          <button
            type="button"
            class="plain"
            @click=${() => {
              this.#set(this.value.filter((_entry, at) => at !== index));
            }}
          >
            ${this.text('form.remove')}
          </button>
        </div>
        ${this.#renderers[absence.kind](absence as never, index)}
      </div>
    `;
  }

  /** Auswahl der Wochentage, gemeinsam für „Wochentage“ und „Wiederkehrend“. */
  #weekdayChips(weekdays: readonly number[], index: number): TemplateResult {
    return html`
      <tw-chip-select
        .label=${this.text('absence.weekdays')}
        .options=${weekdayOptions(this.language)}
        compact
        .selected=${toIds(weekdays)}
        @tw-change=${onChange<string[]>((ids) => {
          this.replaceAt(this.value, index, { weekdays: toNumbers(ids) });
        })}
      ></tw-chip-select>
    `;
  }

  #kindOptions(): readonly { id: string; label: string }[] {
    return ABSENCE_KINDS.map((kind) => ({ id: kind, label: this.text(`absence.${kind}`) }));
  }

  #set(next: readonly AbsenceWire[]): void {
    emitChange(this, next);
  }
}

defineOnce(FORM_TAGS.absenceEditor, TwAbsenceEditor);
