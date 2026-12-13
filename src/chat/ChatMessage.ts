import type {ChatMessageData} from './types';

export class ChatMessage {
  readonly element: HTMLLIElement;

  constructor(message: ChatMessageData) {
    const username = document.createElement('span');
    username.className = 'chat-message__username';
    username.textContent = message.username;

    const time = document.createElement('time');
    time.className = 'chat-message__time';
    time.dateTime = message.createdAt;
    time.textContent = formatTime(new Date(message.createdAt));

    const meta = document.createElement('div');
    meta.className = 'chat-message__meta';
    meta.append(username, time);

    const text = document.createElement('p');
    text.className = 'chat-message__text';
    text.textContent = message.text;

    this.element = document.createElement('li');
    this.element.className = 'chat-message';
    this.element.classList.toggle('chat-message--own', message.isOwn);
    this.element.append(meta, text);
  }
}

function formatTime(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}
