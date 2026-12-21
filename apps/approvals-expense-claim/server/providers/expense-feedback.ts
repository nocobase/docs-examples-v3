import type { Application } from '@nocobase/app-server/application';
import {
  ApprovalFlowsError,
  registerApprovalAction,
  registerApprovalNoticeEvent,
  type ApprovalActionContext,
} from '@nocobase/app-plugin-approvals/server';
import { ServiceProvider } from '@nocobase/service-provider';
import { z } from 'zod';

/** The switch in flow.json: `"actions": { "extensions": { "expense.requestInfo": true } }`. */
export const REQUEST_INFO = 'expense.requestInfo';
/** Shares the switch of REQUEST_INFO, so the flow only turns on one entry. */
export const ANSWER_INFO = 'expense.answerInfo';
export const INFO_REQUESTED = 'expense.infoRequested';
export const INFO_ANSWERED = 'expense.infoAnswered';

const comment = z.string().trim().min(1).max(2000);

/** People who already handled an earlier step of this round and are still active. */
function earlierReviewers(context: ApprovalActionContext): string[] {
  const ids = context.tasks
    .filter(
      (task) =>
        task.kind !== 'cc' &&
        task.nodeKey !== context.node.key &&
        task.status !== 'pending' &&
        !task.auto &&
        task.assigneeId !== null &&
        task.assigneeId !== context.actorId &&
        context.participants.has(task.assigneeId),
    )
    .map((task) => task.assigneeId as string);
  return [...new Set(ids)];
}

/** Requests sent to this person that have no answer yet. */
function openRequestsFor(context: ApprovalActionContext, userId: string) {
  const answered = new Set(
    context.events
      .filter((event) => event.data['key'] === ANSWER_INFO)
      .map((event) => event.data['requestId']),
  );
  return context.events.filter(
    (event) =>
      event.data['key'] === REQUEST_INFO &&
      event.data['recipientId'] === userId &&
      !answered.has(event.id) &&
      // The person who asked must still be waiting on that task.
      context.tasks.some(
        (task) => task.id === event.taskId && task.status === 'pending',
      ),
  );
}

/**
 * Registers the two actions and their notifications. `available()` and `execute()` run inside the approval
 * transaction, also during a precheck and in `approvals test`, so they only read the context and return data.
 * The registrations live in this application's container and go away with it; `approvals test` reads them after it
 * has started and closed the application, so this provider does not remove them on shutdown.
 */
export default class ExpenseFeedbackProvider extends ServiceProvider<Application> {
  readonly name = 'app/expense-feedback';

  override async boot(): Promise<void> {
    for (const [event, name, trigger, recipients, title, body] of [
      [
        INFO_REQUESTED,
        'Information requested',
        'A finance reviewer asks you about a claim',
        'The earlier reviewer who was asked',
        '{{actor.nickname}} asks about “{{document.title}}”',
        '{{actor.nickname}} needs more information about {{approval.name}} “{{document.title}}”. Open it to answer: {{document.url}}',
      ],
      [
        INFO_ANSWERED,
        'Information provided',
        'An earlier reviewer answers your request',
        'The reviewer who asked',
        '{{actor.nickname}} answered about “{{document.title}}”',
        '{{actor.nickname}} answered your question about {{approval.name}} “{{document.title}}”: {{document.url}}',
      ],
    ] as const) {
      await registerApprovalNoticeEvent(this.app, {
        event,
        context: 'cc',
        contributor: 'approvals-expense-claim',
        contributorLabel: 'Expense claims',
        name,
        trigger,
        recipients,
        locales: ['en-US'],
        variables: [],
        defaults: () => ({ title, body }),
      });
    }

    registerApprovalAction(this.app, {
      key: REQUEST_INFO,
      label: { 'en-US': 'Request info', 'zh-CN': '请求补充说明' },
      target: 'task',
      nodes: ['approve'],
      roles: ['assignee'],
      statuses: ['running'],
      bumpRevision: false,
      schema: z.strictObject({ recipientId: z.string().min(1), comment }),
      // Offer only the earlier reviewers; an empty list hides the button.
      available: (context) =>
        earlierReviewers(context).map((userId) => ({ id: userId, userId })),
      execute: (context, input) => {
        if (!earlierReviewers(context).includes(input.recipientId))
          throw new ApprovalFlowsError(
            'INVALID_ARGUMENT',
            'Ask someone who reviewed an earlier step.',
          );
        return {
          data: { recipientId: input.recipientId, comment: input.comment },
          notify: {
            event: INFO_REQUESTED,
            userIds: [input.recipientId],
            comment: input.comment,
          },
        };
      },
    });
    registerApprovalAction(this.app, {
      key: ANSWER_INFO,
      switchKey: REQUEST_INFO,
      label: { 'en-US': 'Answer request', 'zh-CN': '回复补充说明' },
      target: 'document',
      nodes: ['approve'],
      roles: ['assignee'],
      statuses: ['running'],
      bumpRevision: false,
      schema: z.strictObject({ requestId: z.string().min(1), comment }),
      available: (context) =>
        openRequestsFor(context, context.actorId).map((event) => ({
          id: event.id,
          text:
            typeof event.data['comment'] === 'string'
              ? event.data['comment']
              : '',
          ...(event.actorId ? { userId: event.actorId } : {}),
        })),
      execute: (context, input) => {
        const request = openRequestsFor(context, context.actorId).find(
          (event) => event.id === input.requestId,
        );
        if (!request?.actorId)
          throw new ApprovalFlowsError(
            'INVALID_ARGUMENT',
            'This request is closed or was not sent to you.',
          );
        return {
          data: { requestId: request.id, comment: input.comment },
          notify: {
            event: INFO_ANSWERED,
            userIds: [request.actorId],
            comment: input.comment,
          },
        };
      },
    });
  }
}
