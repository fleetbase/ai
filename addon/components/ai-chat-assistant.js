import AiPromptComponent from './ai-prompt';
import { action } from '@ember/object';
import { tracked } from '@glimmer/tracking';
import { task } from 'ember-concurrency';

/** Tools that only look up console commands are plumbing, not sources worth naming. */
const UNLISTED_TOOLS = ['core.find_console_commands', 'core.propose_console_command'];

/** `fleet-ops` → `Fleet-Ops`. */
export function moduleTitle(module) {
    return String(module)
        .split('-')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join('-');
}

/** `⌘J` on Apple platforms, `Ctrl+J` elsewhere. */
export function shortcutLabel(platform = window.navigator.platform) {
    return /Mac|iPhone|iPad|iPod/.test(platform ?? '') ? '⌘J' : 'Ctrl+J';
}

/**
 * Fleetbase AI pinned in the canvas shell's chat card (G4). The card renders it
 * twice from the `chat-assistant` registry: `@slot="row"` at the top of the
 * conversation list, and `@slot="pane"` beside it when opened. It is the floating
 * prompt's conversation (the same service and turns) in the chat card's chrome.
 */
export default class AiChatAssistantComponent extends AiPromptComponent {
    @tracked tools = [];

    suggestions = ['Summarize today', 'Find late orders', 'Draft a customer update'];

    get isPane() {
        return this.args.slot === 'pane';
    }

    get shortcut() {
        return shortcutLabel();
    }

    /** Proposed actions and console actions still waiting for the user's answer. */
    get waitingCount() {
        return this.turns.reduce((count, turn) => {
            const previews = turn.actionPreviews.filter((preview) => preview.ready === true && !preview.isDisabled).length;
            const uiActions = turn.uiActions.filter((uiAction) => uiAction.status === 'pending').length;
            return count + previews + uiActions;
        }, 0);
    }

    get rowSubtitle() {
        const waiting = this.waitingCount;
        if (waiting) {
            return `${waiting} ${waiting === 1 ? 'action' : 'actions'} waiting for you`;
        }
        return this.ai.currentSession?.title || 'Ask about your operations';
    }

    /** What it can read, from the capabilities the server lists. */
    get subtitle() {
        const modules = [...new Set(this.tools.map((tool) => tool.module).filter((module) => module && module !== 'core'))].map(moduleTitle);
        const reads = modules.length ? `Reads ${modules.join(', ')}` : 'Reads your Fleetbase data';
        return `${reads} · acts as you, only after you confirm`;
    }

    get scrollKey() {
        return `${this.showHistory}|${this.responseScrollSignature}`;
    }

    /** Each turn with the sources it read: the labels of the tools it called. */
    get turns() {
        const labels = new Map(this.tools.map((tool) => [tool.key, tool.label]));
        return super.turns.map((turn) => {
            const keys = (turn.steps ?? []).filter((step) => step.type === 'tool_call' && step.tool && !UNLISTED_TOOLS.includes(step.tool)).map((step) => step.tool);
            const sources = [...new Set(keys)].map((key) => labels.get(key)).filter(Boolean);
            return { ...turn, sources };
        });
    }

    /**
     * Once rendered: the pane loads what it can read, and either slot loads the
     * latest chat if none is open yet (the row's subtitle counts its waiting actions).
     */
    @action prepare() {
        if (this.isPane) {
            this.loadTools.perform();
        }
        if (!this.ai.currentSession) {
            this.ai.loadLatestSession.perform();
        }
    }

    @task *loadTools() {
        try {
            const response = yield this.fetch.get('tools', {}, { namespace: 'ai/int/v1' });
            this.tools = response.tools ?? [];
        } catch (error) {
            this.tools = [];
        }
    }

    @action setPrompt(value) {
        this.prompt = value;
    }

    @action ask(prompt) {
        this.prompt = prompt;
        return this.submit();
    }

    @action close() {
        this.showHistory = false;
        this.args.onClose?.();
    }
}
