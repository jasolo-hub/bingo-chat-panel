import {createIcon, createIconButton} from './icons';
import type {FontSize} from './types';

export interface ChatInputHandlers {
  onSend(text: string): void;
  onDraftChange(text: string): void;
  onToggleFontSize(): void;
}

export class ChatInput {
  readonly element: HTMLElement;
  private readonly input: HTMLInputElement;
  private readonly sendButton: HTMLButtonElement;
  private readonly fontSizeButton: HTMLButtonElement;

  constructor(handlers: ChatInputHandlers) {
    this.input = document.createElement('input');
    this.input.className = 'chat-input__field';
    this.input.type = 'text';
    this.input.name = 'message';
    this.input.autocomplete = 'off';
    this.input.placeholder = 'Type a message';
    this.input.maxLength = 200;
    this.input.setAttribute('enterkeyhint', 'send');
    this.input.addEventListener('input', () => handlers.onDraftChange(this.input.value));

    const labelText = document.createElement('span');
    labelText.className = 'visually-hidden';
    labelText.textContent = 'Message';

    // The input sits inside its label, so the two are linked without an id.
    const label = document.createElement('label');
    label.className = 'chat-input__label';
    label.append(labelText, this.input);

    const sendText = document.createElement('span');
    sendText.className = 'chat-input__send-label';
    sendText.textContent = 'Send';

    this.sendButton = document.createElement('button');
    this.sendButton.type = 'submit';
    this.sendButton.className = 'chat-input__send';
    this.sendButton.disabled = true;
    this.sendButton.setAttribute('aria-label', 'Send');
    this.sendButton.append(createIcon('send'), sendText);

    const form = document.createElement('form');
    form.className = 'chat-input__form';
    form.append(label, this.sendButton);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      handlers.onSend(this.input.value);
      this.input.focus();
    });

    this.fontSizeButton = createIconButton('fontSize', 'Large text');
    this.fontSizeButton.setAttribute('aria-pressed', 'false');
    this.fontSizeButton.addEventListener('click', () => handlers.onToggleFontSize());

    this.element = document.createElement('div');
    this.element.className = 'chat-input';
    this.element.append(form, this.fontSizeButton);
  }

  setDraft(text: string): void {
    // The store echoes every keystroke back here; only write when it really differs (after a send).
    if (this.input.value !== text) {
      this.input.value = text;
    }
    this.sendButton.disabled = text.trim() === '';
  }

  setFontSize(size: FontSize): void {
    this.fontSizeButton.setAttribute('aria-pressed', size === 'large' ? 'true' : 'false');
  }

  focus(): void {
    this.input.focus();
  }
}
