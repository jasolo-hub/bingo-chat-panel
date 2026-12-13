# AI prompts

Tool: Claude Code (CLI). Prompts are listed in order, lightly edited.

## 1. Plan request

```text
I'm doing a 2-hour take-home: a small responsive chat panel for a bingo game.
Starter: TypeScript, plain DOM APIs, CSS, Vite, Vitest + jsdom. No UI framework.
Read README.md for the requirements.

Constraints:
- Keep it small and readable. No libraries, no state-management frameworks.
- Each UI part is a small class with a `readonly element: HTMLElement`, like the
  starter's ExerciseApp. Keep ExerciseApp as the entry point and mount the panel in it.
- Render user text only with textContent, never innerHTML.
- Semantic HTML: <form>, <button type="...">, <label> (visually hidden is fine),
  role="log" with aria-live="polite" for the message list.
- Strict TypeScript, no `any`.

File structure (src/chat/):
  types.ts          ChatMessage type
  sampleMessages.ts  5–6 local sample messages
  chatStore.ts      tiny store: state + subscribe + actions
  ChatPanel.ts      container: open/closed, wires the parts, "open chat" button
  ChatInput.ts      top row: form (input + Send), font-size toggle, hide button
  ChatMessages.ts   message list, newest first
  ChatMessage.ts    one message: username + time on one row, text below
  icons.ts          3–4 simple inline SVG icons written from scratch
CSS in src/css/chat.css.

Don't write code yet. First reply with a short plan: the store's state shape and actions,
and each class's public API. I'll confirm or change it.

For daily tasks use opus model to not drain the tokens, thinking and decisions only with fable.
```

## 2. Plan confirmed

```text
i like everything you proposed, actualy chat/player tabs will be implemented in later steps
```

## 3. Types, sample messages, store

```text
Go ahead with types.ts, sampleMessages.ts and chatStore.ts.
- ChatMessage: id, username, text, createdAt (ISO string), isOwn (boolean).
- Sample messages: bingo table chat, e.g. "Good luck everyone!", "One number away!",
  "BINGO!" — different player names.
- Store: a plain class, no library. subscribe(listener) returns an unsubscribe function.
- send(text): trim; ignore empty or whitespace-only; add as own message with username "You".
- Keep the draft in the store so it survives closing the panel.
- fontSize: 'normal' | 'large'.
```

## 4. UI classes and panel

```text
Now the UI classes and ChatPanel, mounted from ExerciseApp.
Layout (like an in-game chat overlay):
- Top row: input + Send button inside one rounded field, then the font-size toggle
  and a "hide chat" button.
- Under it: the message list, newest message first. Each message is a small rounded
  bubble: username (muted) and time (HH:MM, 24h) on one row, text below. Own messages
  show "You".
- When hidden, the panel is removed from view with the `hidden` attribute, and an
  "Open chat" button with a chat icon appears.

Behaviour:
- Submitting the form sends via the store and clears the input; Send is disabled
  while the input is empty or whitespace.
- Font toggle is a button with aria-pressed; it switches data-font-size on the panel.
- Focus: after hiding, move focus to the "Open chat" button; after opening, to the input.
- All buttons have accessible names (aria-label where there is only an icon).
- Components re-render from store state via subscribe; don't rebuild the whole panel
  on each keystroke (the input keeps its own value; only store the draft).
```

## 5. Stylesheet

```text
Write src/css/chat.css.
- A few CSS variables at the top (colors, spacing, radius, two chat font sizes),
  dark translucent overlay style: dark navy panel, muted grey-blue usernames,
  white text, a blue accent for the active Send button.
- Wide screens: the panel is a column on the left side, about 360px wide, input on top,
  scrollable message list below.
- Narrow screens (max-width: 600px): the panel becomes a bottom sheet across the full
  width, max ~60vh, with the list scrollable.
- [data-font-size="large"] increases the message font size.
- Visible :focus-visible outline on all controls; respect prefers-reduced-motion
  for any transition.
```

## 6. Icon-only Send on narrow screens

After the AI reported that the placeholder was clipped at 320px ("Type a mess") and that the fix would be hiding the "Send" text there:

```text
we need to fix it in that way so when swithing view no text inside send button
```

## 7. Minimum height for the bottom sheet

After the AI flagged that a short bottom sheet could leave the input behind the iOS keyboard:

```text
set some min height of chat to fix that issue
```

## 8. Chat and Player tabs

```text
Add the optional Chat and Player tabs.
- New files: src/chat/ChatTabs.ts, src/chat/PlayerList.ts, src/chat/samplePlayers.ts.
- Player type: id, name, cardsCount (number of bingo cards), isOnline? keep it simple.
  5–6 sample players, local data only.
- Store: add activeTab: 'chat' | 'players' and a setTab(tab) action.
- Tabs at the top of the panel. Use the WAI-ARIA tabs pattern: role="tablist",
  each tab a <button role="tab"> with aria-selected and aria-controls, each page
  role="tabpanel" with aria-labelledby. Only the active tab is in the Tab order
  (tabindex 0, the other -1); Left/Right arrows move between tabs, Home/End go
  to the first/last.
- Chat tab: the existing input row + message list. Player tab: a simple list
  (<ul>) of players with name and number of cards.
- Hide the inactive panel with the `hidden` attribute. Don't destroy it, so the
  draft and scroll position survive switching tabs.
- Same styling as the rest of the panel; the active tab gets an underline in the
  accent colour.
```

## 9. Extra tab test

```text
extra test 5. Selecting the Player tab shows the player list and hides the chat page;
   ArrowRight on the Chat tab moves focus to the Player tab.
```

## 10. Focus when returning to the Chat tab

```text
i noticed when u come back to chat tab after being in player tab focus not visible on input
```

## 11. Tests

```text
Replace the starter test with tests in tests/src/ChatPanel.spec.ts using Vitest + jsdom,
testing through the DOM like a user would:
1. Typing a message and submitting the form adds it to the list and clears the input.
2. A whitespace-only message is not added.
3. Hiding the panel shows the "Open chat" button; reopening shows the same messages
   and keeps an unsent draft.
4. The font toggle switches data-font-size and aria-pressed.
Query by role or label where possible, not by CSS class.
```

## 12. Message id counter

Translated from Russian:

```text
nextId() in the store walks through all messages every time. A simple counter,
private lastId, is better: it is O(1), and nothing breaks if the history is capped later.
```
