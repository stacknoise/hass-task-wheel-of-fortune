import { LitElement, css, html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';

import { modelsOf } from '../api/index.ts';
import type {
  ApiClient,
  AssignmentObject,
  HistoryPage,
  PersonObject,
  RoundHead,
  ScheduleObject,
  StatisticsReport,
  TaskObject,
} from '../api/index.ts';
import { baseStyles, tokenStyles, viewStyles } from '../components/index.ts';
import '../components/index.ts';
import {
  ACTIVITY_COUNT,
  EVENT_CHIP_SELECT,
  FILTER_ALL,
  OVERVIEW_MONTHS,
  OVERVIEW_WEEKS,
  PAIR,
  PERIOD_NUMBER_OFFSET,
  STATUS_TONES,
  VIEW_TAGS,
} from '../constants/index.ts';
import { formatDateTime, formatNumber } from '../i18n/format.ts';
import { translate } from '../i18n/index.ts';
import type { TextKey, TextParams } from '../i18n/index.ts';
import { AsyncValue, LiveLoad, StoreController, indexById } from '../state/index.ts';
import type { AreaNames } from '../state/index.ts';
import { roomTags } from './room.ts';
import { personChips } from './person-chips.ts';
import { assignmentGroups } from './overview-assignments.ts';
import type { AssignmentHandlers } from './overview-assignments.ts';
import {
  filterByPerson,
  groupByRound,
  isDue,
  recentActivity,
  upcomingDraws,
} from './overview-model.ts';
import { defineOnce } from '../components/define.ts';

type Activity = ReturnType<typeof recentActivity>[number];

/** Die Daten der Karte mit den offenen Zuteilungen. */
interface AssignmentsData {
  readonly persons: readonly PersonObject[];
  readonly personById: ReadonlyMap<string, PersonObject>;
  readonly taskById: ReadonlyMap<string, TaskObject>;
  readonly schedules: readonly ScheduleObject[];
  readonly assignments: readonly AssignmentObject[];
  readonly rounds: readonly RoundHead[];
}

/** Übersicht: nächste Auslosung, offene Zuteilungen mit Erledigen und Tauschen, Punkte, Aktivität. */
export class TwOverviewView extends LitElement {
  static override properties = {
    language: { type: String },
    _filter: { state: true },
    _plan: { state: true },
    _swapOpen: { state: true },
    _busy: { state: true },
    _failed: { state: true },
  };

  static override styles = [
    tokenStyles,
    baseStyles,
    viewStyles,
    css`
      :host {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
        gap: var(--tw-space-m);
        align-items: stretch;
      }
      .card {
        margin: 0;
      }
      .wide {
        grid-column: 1 / -1;
      }
      .next-name {
        font-size: 1.5em;
        font-weight: 500;
      }
      ul {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      li {
        padding: var(--tw-space-s) 0;
        border-top: 1px solid var(--tw-color-divider);
      }
      h3 {
        margin: 0;
        font-size: 1em;
        font-weight: 500;
      }
      .group-head {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: var(--tw-space-field);
        margin-top: var(--tw-space-field);
      }
      .group-head + ul {
        margin-top: var(--tw-space-field);
      }
      .info {
        flex-basis: 16em;
      }
      .swap {
        padding: var(--tw-space-s) 0 0 40px;
      }
      @media (min-width: 900px) {
        .assignments {
          grid-column: span 2;
        }
      }
    `,
  ];

  declare language: string;
  declare _filter: string;
  declare _plan: number;
  declare _swapOpen: string;
  declare _busy: boolean;
  declare _failed: boolean;

  readonly #store = new StoreController(this);
  readonly #points = new AsyncValue<StatisticsReport>(this);
  readonly #activity = new AsyncValue<HistoryPage>(this);
  readonly #live = new LiveLoad();

  constructor() {
    super();
    this.language = '';
    this._filter = FILTER_ALL;
    this._plan = 0;
    this._swapOpen = '';
    this._busy = false;
    this._failed = false;
    this.addEventListener(EVENT_CHIP_SELECT, (event) => {
      this._filter = (event as CustomEvent<string>).detail;
    });
  }

  protected override willUpdate(): void {
    const client = this.#store.client;
    if (client && this.#live.due(this.#store.state?.snapshot, true)) {
      this.#refresh(client);
    }
  }

  protected override render(): TemplateResult | typeof nothing {
    const snapshot = this.#store.state?.snapshot;
    if (!snapshot) {
      return nothing;
    }
    const persons = modelsOf(snapshot, 'persons');
    const tasks = modelsOf(snapshot, 'tasks');
    const schedules = modelsOf(snapshot, 'schedules');
    const assignments = modelsOf(snapshot, 'assignments');
    const rounds = modelsOf(snapshot, 'rounds');
    const personById = indexById(persons);
    return html`
      ${this.#nextDraw(upcomingDraws(schedules), tasks, snapshot.now)}
      ${this.#assignments({
        persons,
        personById,
        taskById: indexById(tasks),
        schedules,
        assignments,
        rounds,
      })}
      ${this.#pointsCard(personById)} ${this.#activityCard(personById, indexById(tasks))}
    `;
  }

  #text(key: TextKey, params?: TextParams): string {
    return translate(key, this.language, params);
  }

  #nextDraw(
    draws: readonly ScheduleObject[],
    tasks: readonly TaskObject[],
    now: string,
  ): TemplateResult {
    const index = Math.min(this._plan, Math.max(draws.length - 1, 0));
    const draw = draws[index];
    return html`
      <section class="card wide" aria-live="polite">
        <h2>${this.#text('overview.next')}</h2>
        ${
          draw?.next_run
            ? this.#drawDetails(draw, draws.length, index, tasks, now)
            : html`<p class="empty">${this.#text('overview.nextNone')}</p>`
        }
      </section>
    `;
  }

  /** Blättert zum vorigen oder nächsten Zeitplan. */
  #planButton(
    label: TextKey,
    symbol: string,
    disabled: boolean,
    onClick: () => void,
  ): TemplateResult {
    return html`<button
      type="button"
      class="action"
      aria-label=${this.#text(label)}
      ?disabled=${disabled}
      @click=${onClick}
    >
      ${symbol}
    </button>`;
  }

  #drawDetails(
    draw: ScheduleObject,
    count: number,
    index: number,
    tasks: readonly TaskObject[],
    now: string,
  ): TemplateResult {
    const names = new Map(tasks.map((task) => [task.id, task.name]));
    const step = (delta: number): void => {
      this._plan = (index + delta + count) % count;
    };
    return html`
      <div class="row">
        ${this.#planButton('overview.prevPlan', '‹', count < PAIR, () => {
          step(-1);
        })}
        <div class="grow">
          ${this.#drawText(draw, names, now)}
          <div class="muted">
            ${this.#text('overview.position', { position: index + 1, count })}
          </div>
        </div>
        ${this.#planButton('overview.nextPlan', '›', count < PAIR, () => {
          step(1);
        })}
      </div>
    `;
  }

  /** Name, Termin (mit „fällig“), Periode und Aufgaben der nächsten Auslosung. */
  #drawText(draw: ScheduleObject, names: ReadonlyMap<string, string>, now: string): TemplateResult {
    return html`
      <div class="next-name">${draw.name}</div>
      <div>
        ${formatDateTime(draw.next_run ?? '', this.language)}
        ${isDue(draw, now) ? html`<strong>(${this.#text('overview.dueNow')})</strong>` : nothing}
      </div>
      <div class="muted">
        ${this.#text('overview.nextPeriod', { period: draw.next_period + PERIOD_NUMBER_OFFSET })}
      </div>
      <div class="muted">
        ${this.#text('overview.nextTasks', { count: draw.entries.length })}:
        ${draw.entries.map((entry) => names.get(entry.task_id) ?? '').join(', ')}
      </div>
    `;
  }

  #assignments(data: AssignmentsData): TemplateResult {
    const { persons, assignments } = data;
    return html`
      <section class="card assignments">
        <div class="row">
          <h2 class="grow">${this.#text('overview.assignments')}</h2>
          <span class="muted"
            >${this.#text('overview.openCount', { count: assignments.length })}</span
          >
        </div>
        <tw-chips
          .items=${personChips(persons, this.#text('overview.filterAll'))}
          selected=${this._filter}
          label=${this.#text('overview.filter')}
        ></tw-chips>
        ${
          this._failed
            ? html`<p class="error" role="alert">${this.#text('overview.actionError')}</p>`
            : nothing
        }
        ${this.#assignmentList(data)}
      </section>
    `;
  }

  /** Die offenen Zuteilungen der gewählten Person, nach Runde gruppiert. */
  #assignmentList(data: AssignmentsData): TemplateResult {
    const visible = filterByPerson(data.assignments, this._filter);
    if (visible.length === 0) {
      return html`<p class="empty">${this.#text('overview.noAssignments')}</p>`;
    }
    return assignmentGroups({
      language: this.language,
      groups: groupByRound(visible, data.rounds, data.schedules),
      persons: data.persons,
      personById: data.personById,
      taskById: data.taskById,
      areas: this.#areas(),
      swapOpen: this._swapOpen,
      busy: this._busy,
      handlers: this.#handlers(),
    });
  }

  #handlers(): AssignmentHandlers {
    return {
      complete: (id) => {
        this.#act((client) => client.complete(id));
      },
      deleteRound: (id) => {
        this.#act((client) => client.deleteRound(id));
      },
      skip: (id) => {
        this.#act((client) => client.skip(id));
      },
      toggleSwap: (id) => {
        this._swapOpen = this._swapOpen === id ? '' : id;
      },
      swap: (id, personId) => {
        this.#act((client) => client.swap(id, personId));
      },
    };
  }

  #pointsCard(personById: ReadonlyMap<string, PersonObject>): TemplateResult {
    const standings = [...(this.#points.value?.standings ?? [])]
      .filter((standing) => personById.has(standing.person_id))
      .sort((a, b) => b.points - a.points);
    return html`
      <section class="card">
        <h2>${this.#text('overview.pointsMonth')}</h2>
        ${this.#points.status === 'error' ? this.#loadError() : nothing}
        ${
          standings.length === 0 || standings.every((standing) => standing.points === 0)
            ? html`<p class="empty">${this.#text('overview.pointsEmpty')}</p>`
            : html`<ul>
                ${repeat(
                  standings,
                  (standing) => standing.person_id,
                  (standing) => {
                    const person = personById.get(standing.person_id);
                    return html`<li class="row nowrap">
                      <tw-avatar
                        name=${person?.name ?? ''}
                        color=${person?.color ?? ''}
                      ></tw-avatar>
                      <span class="grow">${person?.name}</span>
                      <strong class="fixed">${standing.points}</strong>
                      <span class="muted"
                        >${this.#text('overview.pointsFair', {
                          fair: formatNumber(standing.fair_points, this.language),
                        })}</span
                      >
                    </li>`;
                  },
                )}
              </ul>`
        }
      </section>
    `;
  }

  #areas(): AreaNames {
    return this.#store.areaNames();
  }

  /** Eine Zeile der letzten Aktivität. */
  #activityRow(
    { assignment, at }: Activity,
    personById: ReadonlyMap<string, PersonObject>,
    taskById: ReadonlyMap<string, TaskObject>,
    areas: AreaNames,
  ): TemplateResult {
    return html`<li class="row nowrap">
      <div class="grow">
        ${personById.get(assignment.person_id)?.name ?? this.#text('common.unknownPerson')} ·
        ${taskById.get(assignment.task_id)?.name ?? this.#text('common.unknownTask')}
        ${roomTags(
          areas,
          taskById.get(assignment.task_id)?.area_ids,
          this.#text('common.unknownArea'),
        )}
        <div class="muted">${formatDateTime(at, this.language)}</div>
      </div>
      <tw-badge class="fixed" tone=${STATUS_TONES[assignment.status]}
        >${this.#text(`status.${assignment.status}`)}</tw-badge
      >
    </li>`;
  }

  #activityCard(
    personById: ReadonlyMap<string, PersonObject>,
    taskById: ReadonlyMap<string, TaskObject>,
  ): TemplateResult {
    const items = recentActivity(this.#activity.value?.entries ?? [], ACTIVITY_COUNT);
    const areas = this.#areas();
    return html`
      <section class="card">
        <h2>${this.#text('overview.activity')}</h2>
        ${this.#activity.status === 'error' ? this.#loadError() : nothing}
        ${
          items.length === 0
            ? html`<p class="empty">${this.#text('overview.activityEmpty')}</p>`
            : html`<ul>
                ${repeat(
                  items,
                  (item) => item.assignment.id,
                  (item) => this.#activityRow(item, personById, taskById, areas),
                )}
              </ul>`
        }
      </section>
    `;
  }

  #loadError(): TemplateResult {
    return html`<p class="error" role="alert">${this.#text('common.loadError')}</p>`;
  }

  #refresh(client: ApiClient): void {
    void this.#points.run(() => client.statistics(OVERVIEW_MONTHS, OVERVIEW_WEEKS));
    void this.#activity.run(() => client.history({ limit: ACTIVITY_COUNT }));
  }

  #act(task: (client: ApiClient) => Promise<unknown>): void {
    const client = this.#store.client;
    if (!client) {
      return;
    }
    this._busy = true;
    this._failed = false;
    task(client)
      .then(() => {
        // Die Statistik lädt sich selbst neu: die Änderung der Zuteilungen kommt als Delta an.
        this._swapOpen = '';
      })
      .catch(() => {
        this._failed = true;
      })
      .finally(() => {
        this._busy = false;
      });
  }
}

defineOnce(VIEW_TAGS.overview, TwOverviewView);
