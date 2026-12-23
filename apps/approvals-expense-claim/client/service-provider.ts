import { ClientApplication, toasterToken } from '@nocobase/app-client';
import type { ClientServiceProviderConstructor } from '@nocobase/app-client/plugins';
import { ServiceProvider } from '@nocobase/service-provider';

import { registerExpenseFeedbackButtons } from './approvals/expense-feedback.js';
import { createToaster } from './lib/toaster.js';

export class DefaultClientServiceProvider extends ServiceProvider<ClientApplication> {
  public readonly name: string = 'approvals-expense-claim/client';
  private previousDocumentTitle: string | undefined;

  public override register(): void {
    // What plugins and pages report through useToaster() reaches the Toaster in client/react-providers.ts from here.
    this.app.container.instance(toasterToken, createToaster());
  }

  public override boot(): Promise<void> {
    const configuredTitle = this.app.config.get<unknown>('app.title');
    const title =
      typeof configuredTitle === 'string' && configuredTitle.trim()
        ? configuredTitle.trim()
        : 'NocoBase';
    this.previousDocumentTitle = document.title;
    document.title = title;
    return Promise.resolve();
  }

  public override shutdown(): Promise<void> {
    if (this.previousDocumentTitle !== undefined) {
      document.title = this.previousDocumentTitle;
    }
    return Promise.resolve();
  }
}

/** The buttons and forms of the custom approval actions in server/providers/expense-feedback.ts. */
export class ExpenseFeedbackClientProvider extends ServiceProvider<ClientApplication> {
  public readonly name: string = 'approvals-expense-claim/expense-feedback';
  private cleanup: (() => void) | undefined;

  public override register(): void {
    this.cleanup = registerExpenseFeedbackButtons();
  }

  public override shutdown(): Promise<void> {
    this.cleanup?.();
    this.cleanup = undefined;
    return Promise.resolve();
  }
}

const serviceProviders: readonly ClientServiceProviderConstructor[] = [
  DefaultClientServiceProvider,
  ExpenseFeedbackClientProvider,
];

export default serviceProviders;
