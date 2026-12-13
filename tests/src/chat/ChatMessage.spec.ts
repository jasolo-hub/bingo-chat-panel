import {describe, expect, test} from 'vitest';
import {ChatMessage} from '../../../src/chat/ChatMessage';
import type {ChatMessageData} from '../../../src/chat/types';

function createMessage(overrides: Partial<ChatMessageData>): ChatMessageData {
  return {id: 1, username: 'Anna', text: 'Hello', createdAt: '2026-01-01T12:00:00.000Z', isOwn: false, ...overrides};
}

function getText(message: ChatMessage, selector: string): string | null {
  return message.element.querySelector(selector)?.textContent ?? null;
}

function renderTime(createdAt: Date): string | null {
  return getText(new ChatMessage(createMessage({createdAt: createdAt.toISOString()})), 'time');
}

describe('ChatMessage', () => {
  test('shows the time as 24-hour HH:MM', () => {
    // Built from local date parts, so the expected text is the same in every time zone.
    expect(renderTime(new Date(2026, 0, 1, 9, 5))).toBe('09:05');
    expect(renderTime(new Date(2026, 0, 1, 21, 30))).toBe('21:30');
  });

  test('an own message has the own class and shows its username and text; others do not have the class', () => {
    const own = new ChatMessage(createMessage({username: 'You', text: 'Bingo!', isOwn: true}));
    const other = new ChatMessage(createMessage({isOwn: false}));

    expect(own.element.classList.contains('chat-message--own')).toBe(true);
    // The username is the only <span> in a message and the text is its <p>.
    expect(getText(own, 'span')).toBe('You');
    expect(getText(own, 'p')).toBe('Bingo!');
    expect(other.element.classList.contains('chat-message--own')).toBe(false);
  });
});
