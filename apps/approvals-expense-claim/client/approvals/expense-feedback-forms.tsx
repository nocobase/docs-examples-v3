import type { ActionFormProps } from '@nocobase/app-plugin-approvals/client';
import { useEffect, useId, type ReactElement } from 'react';

import { Field, FieldLabel, FieldLegend, FieldSet } from '#components/ui/field';
import { Label } from '#components/ui/label';
import { RadioGroup, RadioGroupItem } from '#components/ui/radio-group';
import { Textarea } from '#components/ui/textarea';

type ApprovalDocument = ActionFormProps['document'];

/** The nickname of anyone who has a task in the document's current round. */
function nickname(document: ApprovalDocument, userId: string | undefined) {
  for (const node of document.run?.nodes ?? [])
    for (const task of node.tasks)
      if (task.assignee && task.assignee.id === userId)
        return task.assignee.nickname;
  return userId ?? '';
}

/**
 * One choice from the server's `available()` plus a comment. `field` names the input the action's schema expects
 * for the choice; the first choice is selected until the person picks another.
 */
function ChoiceAndComment({
  document,
  action,
  value,
  onChange,
  field,
  legend,
  describe,
  commentLabel,
}: ActionFormProps & {
  field: string;
  legend: string;
  describe: (choice: { id: string; text?: string; userId?: string }) => string;
  commentLabel: string;
}): ReactElement {
  const id = useId();
  const choices = action.choices ?? [];
  const chosen =
    typeof value[field] === 'string' ? value[field] : choices[0]?.id;
  const comment = typeof value.comment === 'string' ? value.comment : '';
  useEffect(() => {
    if (value[field] === undefined && chosen)
      onChange({ ...value, [field]: chosen });
  }, [chosen, field, onChange, value]);
  return (
    <>
      <FieldSet>
        <FieldLegend variant='label'>{legend}</FieldLegend>
        <RadioGroup
          value={chosen}
          onValueChange={(next) => onChange({ ...value, [field]: next })}
        >
          {choices.map((choice) => (
            <div key={choice.id} className='flex items-center gap-2'>
              <RadioGroupItem value={choice.id} id={`${id}-${choice.id}`} />
              <Label htmlFor={`${id}-${choice.id}`}>
                {describe({
                  ...choice,
                  userId: choice.userId
                    ? nickname(document, choice.userId)
                    : undefined,
                })}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </FieldSet>
      <Field>
        <FieldLabel htmlFor={`${id}-comment`}>{commentLabel}</FieldLabel>
        <Textarea
          id={`${id}-comment`}
          required
          maxLength={2000}
          value={comment}
          onChange={(event) =>
            onChange({ ...value, [field]: chosen, comment: event.target.value })
          }
        />
      </Field>
    </>
  );
}

export function RequestInfoForm(props: ActionFormProps): ReactElement {
  return (
    <ChoiceAndComment
      {...props}
      field='recipientId'
      legend='Ask'
      describe={(choice) => choice.userId ?? choice.id}
      commentLabel='Question'
    />
  );
}

export function AnswerInfoForm(props: ActionFormProps): ReactElement {
  return (
    <ChoiceAndComment
      {...props}
      field='requestId'
      legend='Request'
      describe={(choice) => `${choice.userId ?? ''}: ${choice.text ?? ''}`}
      commentLabel='Answer'
    />
  );
}

/** Shown under the request in the document's activity: who was asked. */
export function RequestInfoActivity({
  document,
  event,
}: {
  document: ApprovalDocument;
  event: { readonly data: Readonly<Record<string, unknown>> };
}): ReactElement {
  const recipient = event.data['recipientId'];
  return (
    <span>
      Asked {nickname(document, typeof recipient === 'string' ? recipient : '')}
    </span>
  );
}
