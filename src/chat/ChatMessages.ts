import {ChatMessage} from './ChatMessage';
import type {ChatMessageData} from './types';

export class ChatMessages {
  readonly element: HTMLElement;
  private readonly list: HTMLOListElement;
  private renderedCount = 0;

  constructor() {
    this.list = document.createElement('ol');
    this.list.className = 'chat-messages__list';

    this.element = document.createElement('div');
    this.element.className = 'chat-messages';
    this.element.setAttribute('role', 'log');
    this.element.setAttribute('aria-live', 'polite');
    this.element.setAttribute('aria-label', 'Chat messages');
    this.element.tabIndex = 0;
    this.element.appendChild(this.list);
  }

  render(messages: readonly ChatMessageData[]): void {
    // Only add the new messages: rebuilding the list would make screen readers re-announce all of them.
    const newMessages = messages.slice(this.renderedCount);
    if (newMessages.length === 0) {
      return;
    }

    for (const message of newMessages) {
      this.list.prepend(new ChatMessage(message).element);
    }

    if (this.renderedCount > 0) {
      this.element.scrollTop = 0;
    }
    this.renderedCount = messages.length;
  }
}
