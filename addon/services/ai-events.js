import Service, { inject as service } from '@ember/service';
import Evented from '@ember/object/evented';
import { tracked } from '@glimmer/tracking';

export default class AiEventsService extends Service.extend(Evented) {
    @service ai;
    @service universe;
    /** The canvas shell's chat card hosts Fleetbase AI (G4): the prompt opens there instead. */
    @tracked isHostedInChat = false;

    constructor() {
        super(...arguments);
        document.addEventListener('keydown', this.handleGlobalKeydown);
        this.universe?.on?.('chat.assistant.host', this.setHostedInChat);
        this.isHostedInChat = this.universe?.has?.('chat.assistant.toggle') === true;
    }

    willDestroy() {
        super.willDestroy(...arguments);
        document.removeEventListener('keydown', this.handleGlobalKeydown);
        this.universe?.off?.('chat.assistant.host', this.setHostedInChat);
    }

    setHostedInChat = (isHosted) => {
        this.isHostedInChat = isHosted === true;
    };

    handleGlobalKeydown = (event) => {
        const isShortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'j';

        if (isShortcut) {
            event.preventDefault();
            if (!this.ai.isEnabled) {
                return;
            }
            this.togglePrompt();
        }

        if (event.key === 'Escape' && this.ai.isOpen) {
            this.closePrompt();
        }
    };

    openPrompt() {
        if (!this.ai.isEnabled) {
            return;
        }

        if (this.isHostedInChat) {
            this.universe.trigger('chat.assistant.toggle');
            return;
        }

        this.ai.open();
        this.trigger('prompt.opened');
    }

    closePrompt() {
        this.ai.close();
        this.trigger('prompt.closed');
    }

    togglePrompt() {
        if (!this.ai.isEnabled) {
            this.ai.close();
            return;
        }

        if (this.isHostedInChat) {
            this.universe.trigger('chat.assistant.toggle');
            return;
        }

        this.ai.toggle();
        this.trigger(this.ai.isOpen ? 'prompt.opened' : 'prompt.closed');
    }
}
