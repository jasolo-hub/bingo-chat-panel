import {afterEach, describe, expect, test} from 'vitest';
import {ChatPanel} from '../../../src/chat/ChatPanel';
import {ChatStore} from '../../../src/chat/chatStore';
import type {ChatMessageData, Player} from '../../../src/chat/types';

const messages: readonly ChatMessageData[] = [
  {id: 1, username: 'Anna', text: 'Hello', createdAt: '2026-01-01T12:00:00.000Z', isOwn: false},
  {id: 2, username: 'Ben', text: 'Hi Anna', createdAt: '2026-01-01T12:01:00.000Z', isOwn: false}
];

const players: readonly Player[] = [
  {id: 1, name: 'Anna', cardsCount: 1},
  {id: 2, name: 'Ben', cardsCount: 3}
];

function mountPanel(): void {
  const panel = new ChatPanel(new ChatStore(messages), players);
  document.body.appendChild(panel.element);
}

function query<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error(`No element matches ${selector}`);
  }
  return element;
}

// A simple stand-in for the accessible name: aria-label first, otherwise the visible text.
// Buttons with a role (the tabs) are skipped; getTab finds those.
function getButton(name: string): HTMLButtonElement {
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('button:not([role])'));
  const button = buttons.find((b) => (b.getAttribute('aria-label') ?? b.textContent) === name);
  if (!button) {
    throw new Error(`No button named ${name}`);
  }
  return button;
}

function getTab(name: string): HTMLElement {
  const tabs = Array.from(document.querySelectorAll<HTMLElement>('[role="tab"]'));
  const tab = tabs.find((t) => t.textContent === name);
  if (!tab) {
    throw new Error(`No tab named ${name}`);
  }
  return tab;
}

// Follows the tab's aria-controls, as assistive tech does, and fails if that is not a tabpanel.
function getTabPanel(tab: HTMLElement): HTMLElement {
  const id = tab.getAttribute('aria-controls') ?? '';
  const panel = document.getElementById(id);
  if (!panel || panel.getAttribute('role') !== 'tabpanel') {
    throw new Error(`No tabpanel with id ${id}`);
  }
  return panel;
}

// The field a screen reader announces as "Message": the control of the label with that text.
function getMessageField(): HTMLInputElement {
  const labels = Array.from(document.querySelectorAll('label'));
  const field = labels.find((label) => label.textContent === 'Message')?.control;
  if (!(field instanceof HTMLInputElement)) {
    throw new Error('No field labelled Message');
  }
  return field;
}

const getPanel = () => query<HTMLElement>('section[aria-label="Chat"]');
const getSelectedTab = () => query<HTMLElement>('[role="tab"][aria-selected="true"]');
const getLog = () => query<HTMLElement>('[role="log"]');
// Each message is an <li> in the log; its text is the <p>. Read in DOM order, newest first.
const getMessageTexts = () =>
  Array.from(getLog().querySelectorAll('li > p'), (text) => text.textContent);

// Like a real key press: the event starts at the focused element and bubbles up to the tablist.
function pressKey(key: string): void {
  document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', {key, bubbles: true}));
}

// The store owns the draft: fire 'input' like a real keystroke, or the next render wipes the value.
function typeMessage(text: string): void {
  const field = getMessageField();
  field.value = text;
  field.dispatchEvent(new Event('input', {bubbles: true}));
}

describe('ChatPanel', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  test('typing a message and submitting the form adds it to the list and clears the input', () => {
    mountPanel();
    const field = getMessageField();
    const sendButton = getButton('Send');
    expect(sendButton.disabled).toBe(true);

    typeMessage('Bingo!');
    expect(sendButton.disabled).toBe(false);

    // Clicking a submit button submits its form, as in a browser.
    sendButton.click();

    expect(getMessageTexts()).toEqual(['Bingo!', 'Hi Anna', 'Hello']);
    expect(field.value).toBe('');
    expect(sendButton.disabled).toBe(true);
  });

  test('a whitespace-only message is not added', () => {
    mountPanel();

    typeMessage('   ');
    const sendButton = getButton('Send');
    expect(sendButton.disabled).toBe(true);

    sendButton.click();

    expect(getMessageTexts()).toEqual(['Hi Anna', 'Hello']);
  });

  test('hiding the panel shows the "Open chat" button; reopening shows the same messages and keeps an unsent draft', () => {
    mountPanel();
    const field = getMessageField();
    typeMessage('Sent before hiding');
    getButton('Send').click();
    typeMessage('Half-typed draft');

    getButton('Hide chat').click();

    const openButton = getButton('Open chat');
    expect(getPanel().hidden).toBe(true);
    expect(openButton.hidden).toBe(false);
    expect(document.activeElement).toBe(openButton);

    openButton.click();

    expect(getPanel().hidden).toBe(false);
    expect(openButton.hidden).toBe(true);
    expect(getMessageTexts()).toEqual(['Sent before hiding', 'Hi Anna', 'Hello']);
    expect(field.value).toBe('Half-typed draft');
    expect(document.activeElement).toBe(field);
  });

  test('the font toggle switches data-font-size and aria-pressed', () => {
    mountPanel();
    const toggle = getButton('Large text');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(getPanel().dataset.fontSize).toBe('normal');

    toggle.click();
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(getPanel().dataset.fontSize).toBe('large');

    toggle.click();
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(getPanel().dataset.fontSize).toBe('normal');
  });

  test('selecting the Player tab shows the player list and hides the chat page; ArrowRight on the Chat tab moves focus to the Player tab', () => {
    mountPanel();
    const chatTab = getTab('Chat');
    const playerTab = getTab('Player');
    const chatPage = getTabPanel(chatTab);
    const playerPage = getTabPanel(playerTab);
    expect(getSelectedTab()).toBe(chatTab);

    playerTab.click();

    expect(playerPage.hidden).toBe(false);
    expect(playerPage.querySelectorAll('li')).toHaveLength(players.length);
    expect(chatPage.hidden).toBe(true);
    expect(playerTab.getAttribute('aria-selected')).toBe('true');
    expect(playerTab.tabIndex).toBe(0);
    expect(chatTab.getAttribute('aria-selected')).toBe('false');
    expect(chatTab.tabIndex).toBe(-1);

    chatTab.click();
    expect(chatPage.hidden).toBe(false);
    chatTab.focus();
    pressKey('ArrowRight');

    expect(document.activeElement).toBe(playerTab);
    expect(getSelectedTab()).toBe(playerTab);
  });

  test('the Chat tab is selected at start, the Player tabpanel is hidden, and tabs and tabpanels point at each other', () => {
    mountPanel();
    const chatTab = getTab('Chat');
    const playerTab = getTab('Player');

    expect(chatTab.getAttribute('aria-selected')).toBe('true');
    expect(chatTab.tabIndex).toBe(0);
    expect(playerTab.getAttribute('aria-selected')).toBe('false');
    expect(playerTab.tabIndex).toBe(-1);
    expect(getTabPanel(chatTab).hidden).toBe(false);
    expect(getTabPanel(playerTab).hidden).toBe(true);
    expect(getTabPanel(chatTab).getAttribute('aria-labelledby')).toBe(chatTab.id);
    expect(getTabPanel(playerTab).getAttribute('aria-labelledby')).toBe(playerTab.id);
  });

  test('ArrowRight and ArrowLeft wrap around, Home selects the first tab and End the last', () => {
    mountPanel();
    const chatTab = getTab('Chat');
    const playerTab = getTab('Player');
    playerTab.click();
    playerTab.focus();

    pressKey('ArrowRight');
    expect(getSelectedTab()).toBe(chatTab);
    expect(document.activeElement).toBe(chatTab);

    pressKey('ArrowLeft');
    expect(getSelectedTab()).toBe(playerTab);
    expect(document.activeElement).toBe(playerTab);

    pressKey('Home');
    expect(getSelectedTab()).toBe(chatTab);
    expect(document.activeElement).toBe(chatTab);

    pressKey('End');
    expect(getSelectedTab()).toBe(playerTab);
    expect(document.activeElement).toBe(playerTab);
  });

  test('clicking the Chat tab after the Player tab moves focus to the message input', () => {
    mountPanel();

    getTab('Player').click();
    getTab('Chat').click();

    expect(document.activeElement).toBe(getMessageField());
  });

  test('a typed draft survives switching to the Player tab and back', () => {
    mountPanel();
    typeMessage('Half-typed draft');

    getTab('Player').click();
    getTab('Chat').click();

    expect(getMessageField().value).toBe('Half-typed draft');
    expect(getButton('Send').disabled).toBe(false);
  });

  test('the panel can be hidden from the Player tab, and reopening it focuses the Player tab', () => {
    mountPanel();
    const playerTab = getTab('Player');
    playerTab.click();

    getButton('Hide chat').click();
    expect(getPanel().hidden).toBe(true);
    expect(document.activeElement).toBe(getButton('Open chat'));

    getButton('Open chat').click();

    expect(getPanel().hidden).toBe(false);
    expect(getTabPanel(playerTab).hidden).toBe(false);
    expect(document.activeElement).toBe(playerTab);
  });
});
