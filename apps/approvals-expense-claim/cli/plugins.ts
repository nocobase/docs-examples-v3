import agents from '@nocobase/app-plugin-agents/cli';
import { defineCliPlugins, type AppCliPlugins } from '@nocobase/app-cli';
import approvals from '@nocobase/app-plugin-approvals/cli';

// Array order is command registration order. A plugin contributes its commands
// by appearing in this list; removing its entry and its import removes them.
const cliPlugins: AppCliPlugins = defineCliPlugins([agents, approvals]);

export default cliPlugins;
