> v0.2.0 ~ "Fleetbase AI in the chat card"

# v0.2.0 — Fleetbase AI in the chat card and System admin

---
## New

### The assistant in the chat card
- **Fleetbase AI is pinned at the top of the console's chat card** (window UI): a pane with the conversation and its sources, proposed actions as cards you confirm, and earlier sessions as history.
- When the chat card hosts the assistant, **⌘J** opens it there and the header's AI button steps aside. In the classic layout the header button works as before.

### AI in System admin
- The AI admin panel is **AI** at `/admin/ai`, with **Providers**, **Knowledge base**, **Usage** and **Sessions**, each with a description and search keywords so System admin search finds them.
- **Providers** are settings rows like the core System admin pages: changes are saved from the page's settings bar, which names what is unsaved and offers Discard, and a provider can be tested from its row.
- **Knowledge base** shows the documentation, sync and snapshot as rows, and pages entries by audience and module with readable names.
- Every text field has a placeholder, and fields named by the server show their label.

---
## Fixed

- AI Usage's **Who** and **What** tables keep one line per row: an organization's or user's id is the cell's tooltip instead of a second line under its name.

---
## Upgrading

- Requires **Fleetbase console v0.10.0** or later: `@fleetbase/ember-core` and `@fleetbase/ember-ui` **^0.5.0** (the chat card's assistant slot and the System admin settings bar come from them) and **fleetbase/core-api ^2.1.0** for System admin.
- The server's CI now runs on **PHP 8.4**, as core-api 2.0.14 and later need it.
- No migrations and no configuration changes.

---
## Need help?
- [GitHub Discussions](https://github.com/fleetbase/fleetbase/discussions)
- [Discord](https://discord.gg/HnTqQ6zAVn)
---
