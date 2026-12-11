import { LitElement, css, html } from 'lit';
import type { TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';

import { FORM_TAGS, WEEKDAYS, WEEKDAY_COUNT } from '../constants/index.ts';
import { addDays } from '../state/dates.ts';
import { translate } from '../i18n/index.ts';
import { WEEKDAY_TEXT } from './options.ts';
import { formStyles } from './formStyles.ts';
import { baseStyles, tokenStyles } from './styles.ts';
import { emitChange } from './change.ts';
import { defineOnce } from './define.ts';

const DAY_OF_MONTH_LENGTH = 2;

type DayState = 'present' | 'absent' | 'exception';

/** Zustand eines Tages: eine Ausnahme gilt als anwesend, wird aber gesondert gezeigt. */
function dayState(isPresent: boolean, isException: boolean): DayState {
  if (isException) {
    return 'exception';
  }
  return isPresent ? 'present' : 'absent';
}

/** Tag im Monat eines ISO-Datums (ohne führende Null); leer ohne Datum. */
function dayNumber(day: string): string {
  return day === '' ? '' : String(Number.parseInt(day.slice(-DAY_OF_MONTH_LENGTH), 10));
}

/**
 * Anwesenheit in Wochenzeilen (Montag bis Sonntag); `present` enthält einen Wert je Tag.
 * Mit `start` (Montag, ISO) zeigen die Tage ihr Datum; mit `tappable` lassen sich abwesende Tage und
 * Ausnahmen (`exceptions`) antippen: die Vorschau meldet dann den Tag (ISO) als Änderung.
 */
export class TwWeekPreview extends LitElement {
  static override properties = {
    present: { attribute: false },
    exceptions: { attribute: false },
    start: { type: String },
    min: { type: String },
    tappable: { type: Boolean },
    language: { type: String },
  };

  static override styles = [
    tokenStyles,
    baseStyles,
    formStyles,
    css`
      .grid {
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 1fr));
        gap: 4px;
        max-width: 320px;
      }
      .head {
        font-size: 0.75em;
        color: var(--tw-color-text-muted);
        text-align: center;
      }
      .day {
        height: 24px;
        border-radius: 6px;
        background: var(--tw-color-primary);
      }
      button.day {
        border: 0;
        padding: 0;
        font: inherit;
        font-size: 0.7em;
        color: var(--tw-color-on-primary);
        cursor: default;
      }
      button.day.tap {
        cursor: pointer;
      }
      button.day.tap:focus-visible,
      button.day.tap:hover {
        outline: 2px dashed var(--tw-color-success);
      }
      .day.exception {
        box-sizing: border-box;
        border: 2px dashed var(--tw-color-success);
        background: color-mix(in srgb, var(--tw-color-success) 20%, transparent);
        color: var(--tw-color-success);
        font-weight: 600;
      }
      .day.absent {
        color: var(--tw-color-text-muted);
        background: repeating-linear-gradient(
          45deg,
          var(--tw-color-divider),
          var(--tw-color-divider) 4px,
          transparent 4px,
          transparent 8px
        );
      }
    `,
  ];

  declare present: readonly boolean[];
  declare exceptions: readonly boolean[];
  declare start: string;
  declare min: string;
  declare tappable: boolean;
  declare language: string;

  constructor() {
    super();
    this.present = [];
    this.exceptions = [];
    this.start = '';
    this.min = '';
    this.tappable = false;
    this.language = '';
  }

  #day(
    isPresent: boolean,
    index: number,
    text: (key: Parameters<typeof translate>[0]) => string,
  ): TemplateResult {
    const state = dayState(isPresent, this.exceptions[index] ?? false);
    const day = this.start === '' ? '' : addDays(this.start, index);
    const tap = this.tappable && state !== 'present' && (this.min === '' || day >= this.min);
    const title = `${text('preview.week')} ${String(Math.floor(index / WEEKDAY_COUNT) + 1)}: ${text(`preview.${state}`)}`;
    return html`<button
      type="button"
      class=${`day ${state}${tap ? ' tap' : ''}`}
      ?disabled=${!tap}
      title=${tap ? `${title} – ${text('preview.tap')}` : title}
      @click=${() => {
        emitChange(this, day);
      }}
    >
      ${dayNumber(day)}
    </button>`;
  }

  protected override render(): TemplateResult {
    const text = (key: Parameters<typeof translate>[0]): string => translate(key, this.language);
    return html`
      <span class="label">${text('preview.title')}</span>
      <div class="grid" role="img" aria-label=${text('preview.title')}>
        ${WEEKDAYS.map((day) => html`<span class="head">${text(WEEKDAY_TEXT[day])}</span>`)}
        ${repeat(
          this.present,
          (_, index) => index,
          (isPresent, index) => html` ${this.#day(isPresent, index, text)} `,
        )}
      </div>
    `;
  }
}

defineOnce(FORM_TAGS.weekPreview, TwWeekPreview);
