import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';

import type { AssignmentObject, PersonObject, TaskObject } from '../api/index.ts';
import type { ActionItem } from '../components/index.ts';

import { PERIOD_NUMBER_OFFSET, STATUS } from '../constants/index.ts';
import { formatDateTime } from '../i18n/format.ts';
import { translate } from '../i18n/index.ts';
import type { TextKey, TextParams } from '../i18n/index.ts';
import type { AreaNames } from '../state/index.ts';
import { roomTags } from './room.ts';
import { canSwap, hasNewerDraw, swapTargets } from './overview-model.ts';
import { roundDelete } from './round-delete.ts';
import type { AssignmentGroup, SwapTarget } from './overview-model.ts';

export interface AssignmentHandlers {
  readonly deleteRound: (roundId: string) => void;
  readonly complete: (assignmentId: string) => void;
  readonly skip: (assignmentId: string) => void;
  readonly toggleSwap: (assignmentId: string) => void;
  readonly swap: (assignmentId: string, personId: string) => void;
}

export interface AssignmentsContext {
  readonly language: string;
  readonly groups: readonly AssignmentGroup[];
  readonly persons: readonly PersonObject[];
  readonly personById: ReadonlyMap<string, PersonObject>;
  readonly taskById: ReadonlyMap<string, TaskObject>;
  /** Räume nach Kennung, um den Raum der Aufgabe zu zeigen. */
  readonly areas: AreaNames;
  /** Kennung der Zuteilung, deren Tauschauswahl offen ist. */
  readonly swapOpen: string;
  readonly busy: boolean;
  readonly handlers: AssignmentHandlers;
}

type Translate = (key: TextKey, params?: TextParams) => string;

function swapHint(
  task: TaskObject | undefined,
  assignment: AssignmentObject,
  text: Translate,
): string {
  if (!task?.swap_allowed) {
    return text('overview.swapDisabled');
  }
  return assignment.status === STATUS.open ? '' : text('overview.swapDone');
}

function swapTargetButton(
  assignment: AssignmentObject,
  target: SwapTarget,
  context: AssignmentsContext,
  text: Translate,
): TemplateResult {
  return html`
    <button
      type="button"
      class="action"
      ?disabled=${context.busy}
      @click=${() => {
        context.handlers.swap(assignment.id, target.person.id);
      }}
    >
      <tw-avatar name=${target.person.name} color=${target.person.color}></tw-avatar>
      ${text('overview.swapTarget', {
        person: target.person.name,
        task: target.task?.name ?? text('common.unknownTask'),
      })}
    </button>
  `;
}

function swapChoice(
  assignment: AssignmentObject,
  context: AssignmentsContext,
  roundAssignments: readonly AssignmentObject[],
  text: Translate,
): TemplateResult {
  const task = context.taskById.get(assignment.task_id);
  const targets = swapTargets(
    assignment,
    task,
    roundAssignments,
    context.persons,
    context.taskById,
  );
  return html`
    <div class="row swap" role="group" aria-label=${text('overview.swapWith')}>
      <span class="muted">${text('overview.swapWith')}</span>
      ${
        targets.length === 0
          ? html`<span class="muted">${text('overview.noTargets')}</span>`
          : repeat(
              targets,
              (target) => target.person.id,
              (target) => swapTargetButton(assignment, target, context, text),
            )
      }
      <button
        type="button"
        class="action"
        @click=${() => {
          context.handlers.toggleSwap(assignment.id);
        }}
      >
        ${text('overview.cancel')}
      </button>
    </div>
  `;
}

const ACTION = { complete: 'complete', skip: 'skip', swap: 'swap' } as const;

/** Die Menüeinträge einer offenen Zuteilung. */
function actionItems(
  task: TaskObject | undefined,
  assignment: AssignmentObject,
  text: Translate,
): readonly ActionItem[] {
  return [
    {
      id: ACTION.complete,
      label: text('overview.complete'),
      question: text('overview.completeQuestion'),
      primary: true,
    },
    {
      id: ACTION.swap,
      label: text('overview.swap'),
      title: swapHint(task, assignment, text),
      disabled: !canSwap(task, assignment),
    },
    {
      id: ACTION.skip,
      label: text('overview.skip'),
      question: text('overview.skipQuestion'),
    },
  ];
}

/** Was die Wahl eines Menüeintrags auslöst. */
function actionRunners(
  assignmentId: string,
  handlers: AssignmentHandlers,
): Readonly<Record<string, () => void>> {
  return {
    [ACTION.complete]: () => {
      handlers.complete(assignmentId);
    },
    [ACTION.skip]: () => {
      handlers.skip(assignmentId);
    },
    [ACTION.swap]: () => {
      handlers.toggleSwap(assignmentId);
    },
  };
}

function rowActions(
  assignment: AssignmentObject,
  context: AssignmentsContext,
  text: Translate,
): TemplateResult {
  const task = context.taskById.get(assignment.task_id);
  const items = actionItems(task, assignment, text);
  const run = actionRunners(assignment.id, context.handlers);
  return html`
    <tw-action-menu
      language=${context.language}
      label=${text('overview.actions')}
      .items=${items}
      ?busy=${context.busy}
      @tw-action=${(event: CustomEvent<string>) => {
        run[event.detail]?.();
      }}
    ></tw-action-menu>
  `;
}

function rowMeta(
  assignment: AssignmentObject,
  context: AssignmentsContext,
  text: Translate,
): string {
  return [
    text('overview.due', { date: formatDateTime(assignment.due_at, context.language) }),
    text('overview.points', { points: assignment.points }),
  ].join(' · ');
}

function assignmentRow(
  assignment: AssignmentObject,
  context: AssignmentsContext,
  roundAssignments: readonly AssignmentObject[],
  text: Translate,
): TemplateResult {
  const person = context.personById.get(assignment.person_id);
  const task = context.taskById.get(assignment.task_id);
  const personName = person?.name ?? text('common.unknownPerson');
  return html`
    <li>
      <div class="row">
        <tw-avatar
          name=${person?.name ?? ''}
          color=${person?.color ?? ''}
          title=${personName}
        ></tw-avatar>
        <div class="grow info">
          <div>
            ${task?.name ?? text('common.unknownTask')}
            ${roomTags(context.areas, task?.area_ids, text('common.unknownArea'))}
          </div>
          <div class="muted">${personName} · ${rowMeta(assignment, context, text)}</div>
        </div>
        ${
          assignment.status === STATUS.swapped
            ? html`<tw-badge>${text('status.swapped')}</tw-badge>`
            : nothing
        }
        ${rowActions(assignment, context, text)}
      </div>
      ${
        context.swapOpen === assignment.id
          ? swapChoice(assignment, context, roundAssignments, text)
          : nothing
      }
    </li>
  `;
}

function groupHead(
  group: AssignmentGroup,
  context: AssignmentsContext,
  text: Translate,
): TemplateResult {
  const { round, schedule } = group;
  const title = schedule?.name ?? text('overview.noSchedule');
  const meta = round
    ? text('overview.roundMeta', {
        period: round.period_index + PERIOD_NUMBER_OFFSET,
        date: formatDateTime(round.started_at, context.language),
        open: group.assignments.length,
        total: round.total,
      })
    : text('overview.openCount', { count: group.assignments.length });
  return html`
    <div class="group-head">
      <h3>${title} <span class="muted">${meta}</span></h3>
      ${
        round
          ? roundDelete({
              language: context.language,
              total: round.total,
              done: round.done,
              period: round.period_index,
              newerDraw: hasNewerDraw(round, schedule),
              automatic: schedule?.automatic ?? false,
              busy: context.busy,
              onConfirm: () => {
                context.handlers.deleteRound(round.id);
              },
            })
          : nothing
      }
    </div>
  `;
}

/** Die offenen Zuteilungen, gruppiert nach Auslosung (jüngste zuerst). */
export function assignmentGroups(context: AssignmentsContext): TemplateResult {
  const text: Translate = (key, params) => translate(key, context.language, params);
  return html`${repeat(
    context.groups,
    (group) => group.round?.id ?? '',
    (group) => html`
      <section aria-label=${group.schedule?.name ?? text('overview.noSchedule')}>
        ${groupHead(group, context, text)}
        <ul>
          ${repeat(
            group.assignments,
            (assignment) => assignment.id,
            (assignment) => assignmentRow(assignment, context, group.assignments, text),
          )}
        </ul>
      </section>
    `,
  )}`;
}
