import {describe, expect, test, vi} from 'vitest';
import {ChatStore} from '../../../src/chat/chatStore';
import type {ChatMessageData} from '../../../src/chat/types';

const messages: readonly ChatMessageData[] = [
  {id: 1, username: 'Anna', text: 'Hello', createdAt: '2026-01-01T12:00:00.000Z', isOwn: false},
  {id: 2, username: 'Ben', text: 'Hi Anna', createdAt: '2026-01-01T12:01:00.000Z', isOwn: false}
];

describe('ChatStore', () => {
  test('send appends a trimmed own message and clears the draft in one update', () => {
    const store = new ChatStore(messages);
    store.setDraft('  Bingo!  ');
    const listener = vi.fn();
    store.subscribe(listener);

    store.send('  Bingo!  ');

    const state = store.getState();
    expect(state.messages).toHaveLength(3);
    expect(state.messages[2]).toMatchObject({id: 3, username: 'You', text: 'Bingo!', isOwn: true});
    expect(Number.isNaN(Date.parse(state.messages[2].createdAt))).toBe(false);
    expect(state.draft).toBe('');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  test('whitespace-only text is not added, the draft is kept and listeners are not called', () => {
    const store = new ChatStore(messages);
    store.setDraft('   ');
    const listener = vi.fn();
    store.subscribe(listener);

    store.send('   ');

    expect(store.getState().messages).toHaveLength(2);
    expect(store.getState().draft).toBe('   ');
    expect(listener).not.toHaveBeenCalled();
  });

  test('setDraft stores the draft and does not notify when the value is unchanged', () => {
    const store = new ChatStore(messages);
    const listener = vi.fn();
    store.subscribe(listener);

    store.setDraft('Half-typed');
    expect(store.getState().draft).toBe('Half-typed');
    expect(listener).toHaveBeenCalledTimes(1);

    store.setDraft('Half-typed');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  test('toggleFontSize switches between normal and large', () => {
    const store = new ChatStore(messages);
    expect(store.getState().fontSize).toBe('normal');

    store.toggleFontSize();
    expect(store.getState().fontSize).toBe('large');

    store.toggleFontSize();
    expect(store.getState().fontSize).toBe('normal');
  });

  test('close and open change isOpen, and an unsubscribed listener is no longer called', () => {
    const store = new ChatStore(messages);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    store.close();
    expect(store.getState().isOpen).toBe(false);
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    store.open();
    expect(store.getState().isOpen).toBe(true);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  test('setTab switches the active tab and does not notify when the tab is already active', () => {
    const store = new ChatStore(messages);
    expect(store.getState().activeTab).toBe('chat');
    const listener = vi.fn();
    store.subscribe(listener);

    store.setTab('players');
    expect(store.getState().activeTab).toBe('players');
    expect(listener).toHaveBeenCalledTimes(1);

    store.setTab('players');
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
