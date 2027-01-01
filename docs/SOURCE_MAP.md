# Transcript source map

Source: `all h3 character aura workflows code and chatting(1).txt` (4,337 lines).

| Deliverable | Transcript location | Notes |
|---|---:|---|
| `01_Aura_Face_Builder.json` | lines 3432–3664 | Original graph had three reference Load Image nodes; recovered graph adds the missing fourth and fifth sources. |
| `02_Aura_Body_Builder.json` | lines 3670–3868 | Face reference, body create/edit source, optional edit reference, body builder and gallery. |
| `03_Aura_Character_Sheet.json` | lines 3870–4027 | Face/body root images, AuraAI Character Sheet, sheet gallery and headless-body Save Image output. |
| `04_Aura_Content_Generator.json` | lines 2879–3132 | DNA pack, scene/outfit inputs, content builder, sampler, decoder and gallery. |
| `__init__.py` | lines 1879–1886 | Registration entry point. |
| Initial `nodes.py` helpers + Body Builder + early Character Sheet + Gallery | lines 1889–2092 | Early Character Sheet class was only a contact-sheet placeholder; superseded later. |
| Initial `aura_ui.js` base + Body Builder/Character Sheet UI | lines 2094–2570 | Shared CSS and initial node UI handlers. |
| Content Generator backend + mapping update | lines 2590–2731 | Later appended node and registry. |
| Content Generator UI insertion | lines 2733–2875 | Later UI extension fragment, not a standalone complete file. |
| Face Builder backend + mapping update | lines 3137–3259 | Adds five reference sockets, EDIT source and mark reference. |
| Face Builder UI insertion | lines 3261–3428 | Later UI extension fragment, merged into the shared JS file. |
| Final expanded Character Sheet replacement | lines 4035–4326 | Canonical Character Sheet implementation retained in the consolidated `nodes.py`. |

The lines before the Aura-specific implementation include Ghost-branded draft workflows and a Ghost Character Swap example. They were used as historical context but are not packaged as Aura deliverables.
