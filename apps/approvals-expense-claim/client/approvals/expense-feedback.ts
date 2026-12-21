import {
  registerApprovalActionButton,
  type ApprovalActionButton,
} from '@nocobase/app-plugin-approvals/client';

import {
  AnswerInfoForm,
  RequestInfoActivity,
  RequestInfoForm,
} from './expense-feedback-forms.js';

const buttons: readonly ApprovalActionButton[] = [
  {
    key: 'expense.requestInfo',
    label: { 'en-US': 'Request info', 'zh-CN': '请求补充说明' },
    position: 'taskMore',
    form: RequestInfoForm,
    activity: RequestInfoActivity,
  },
  {
    key: 'expense.answerInfo',
    label: { 'en-US': 'Answer request', 'zh-CN': '回复补充说明' },
    position: 'header',
    form: AnswerInfoForm,
  },
];

/** Registers the buttons of server/providers/expense-feedback.ts; returns the cleanup. */
export function registerExpenseFeedbackButtons(): () => void {
  const cleanups = buttons.map((button) =>
    registerApprovalActionButton(button),
  );
  return () => {
    for (const cleanup of cleanups) cleanup();
  };
}
