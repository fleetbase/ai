import { MenuItem, ExtensionComponent } from '@fleetbase/ember-core/contracts';

export default {
    setupExtension(app, universe) {
        const registryService = universe.getService('registry');
        const menuService = universe.getService('menu');

        registryService.registerRenderableComponent('@fleetbase/console', new ExtensionComponent('@fleetbase/ai-engine', 'ai-prompt'));
        registryService.registerRenderableComponent('header-tray-items', new ExtensionComponent('@fleetbase/ai-engine', 'ai-header-tray-button'));
        // The canvas shell's chat card pins Fleetbase AI at the top of its list (G4).
        registryService.registerRenderableComponent('chat-assistant', new ExtensionComponent('@fleetbase/ai-engine', 'ai-chat-assistant'));

        // System admin (EX2): AI's own pages, named for the job and kind-ordered (settings first,
        // then records, reports and logs), at /admin/ai?view=<page>.
        menuService.registerAdminMenuPanel(
            'AI',
            [
                new MenuItem({
                    title: 'Providers',
                    slug: 'providers',
                    kind: 'settings',
                    priority: 10,
                    icon: 'wand-magic-sparkles',
                    description: 'The AI provider, its model and keys',
                    keywords: ['openai', 'anthropic', 'model', 'api key', 'provider settings'],
                    component: new ExtensionComponent('@fleetbase/ai-engine', 'admin/ai-settings'),
                }),
                new MenuItem({
                    title: 'Knowledge base',
                    slug: 'knowledge-base',
                    kind: 'records',
                    priority: 20,
                    icon: 'book-open',
                    description: 'What the assistant can look up when it answers',
                    keywords: ['documents', 'knowledge', 'sources'],
                    component: new ExtensionComponent('@fleetbase/ai-engine', 'admin/ai-knowledge'),
                }),
                new MenuItem({
                    title: 'Usage',
                    slug: 'usage',
                    kind: 'report',
                    priority: 30,
                    icon: 'chart-column',
                    description: 'Tasks, tokens and failures by organization',
                    keywords: ['usage analytics', 'tokens', 'cost'],
                    component: new ExtensionComponent('@fleetbase/ai-engine', 'admin/ai-usage-analytics'),
                    // Full-width, full-height page instead of the boxed admin panel.
                    overwriteWrapperClass: true,
                    wrapperClass: 'fleetbase-ai-admin-fullbleed',
                }),
                new MenuItem({
                    title: 'Sessions',
                    slug: 'sessions',
                    kind: 'log',
                    priority: 40,
                    icon: 'list-check',
                    description: 'Every task and chat, with its transcript',
                    keywords: ['task logs', 'chat logs', 'transcripts', 'audit'],
                    component: new ExtensionComponent('@fleetbase/ai-engine', 'admin/ai-audit-logs'),
                    overwriteWrapperClass: true,
                    wrapperClass: 'fleetbase-ai-admin-fullbleed',
                }),
            ],
            { slug: 'ai', icon: 'brain', priority: 30 }
        );
    },
};
