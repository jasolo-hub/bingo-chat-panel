# Notes

Run as in the README. No dependencies were added. Time spent: about 1 hour 50 minutes, including the tests and these notes.

## Decisions and trade-offs

- **State survives closing.** Messages, draft, font size and active tab are kept: the panel is hidden with `hidden`, never destroyed, and the draft lives in the store. A player closes the chat to see the game and expects it all back.
- **Structure.** Small classes with a `readonly element` and one small store (state, `subscribe`, actions). Only `ChatPanel` knows the store; the other parts get callbacks.
- **No rebuilding.** Rendering sets attributes and the list adds new items, because a rebuilt `aria-live` list is read out again in full.
- **User text** goes in through `textContent` only.
- **Sending.** Send is disabled for empty or whitespace text; the store also ignores it.
- **Accessibility.** Real form, label and buttons; `role="log"`; focus moves to "Open chat" after hiding and back after opening. The tabs follow the WAI-ARIA pattern. A click on the Chat tab also focuses the message field; arrow keys do not, so keyboard users stay in the tab list.
- **Layout.** Left column on wide screens; up to 600px a bottom sheet (50–60% of the height) with an icon-only Send, so the placeholder fits at 320px.
- **Trade-offs.** Fixed tab ids, so one panel per page. The font toggle changes the messages only. Tests use hand-written role and label helpers instead of a testing library, to add no dependencies.

## What was verified

I checked manually: the panel in the browser, on a wide and a narrow window, with mouse and keyboard. That is how I noticed the missing focus after returning to the Chat tab; it was fixed and covered by a test.

The AI tool also ran:

- `npm test` (20 tests) and `npm run build` after each step;
- headless Chrome with scripted clicks and key presses at five widths from 320 to 1280px;
- a contrast calculation for the see-through panel;
- deliberate breaks in the code, to confirm that the tests fail.

Not verified: Safari, Firefox, a real phone, a screen reader.

## Known gaps and next steps

- **Real-time chat over a WebSocket.** The store only adds own messages; other players are sample data. Next: a connection layer feeding a `receive(message)` action, ids and timestamps from the server, reconnect, and a teardown for the panel.
- **Profanity filter and moderation.** On the server, plus a light client check and a length limit in the store.
- **Long lists.** Cap the stored messages and virtualise the list.
- **Real devices.** The sheet's minimum height should keep the input above the on-screen keyboard; unconfirmed on an iPhone.

## AI use

Claude Code (CLI): a larger model for planning and review, a cheaper one for writing code from the agreed plan. The prompts are in [PROMPTS.md](PROMPTS.md), in order.

I asked for a plan before any code. After each prompt I checked the architecture first, then the components' code, then the working demo.

The commits are grouped by layer and were made at the end; PROMPTS.md shows the real order.
