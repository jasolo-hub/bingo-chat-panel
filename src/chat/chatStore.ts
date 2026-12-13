import type {ChatMessageData, ChatTab, FontSize} from './types';

export interface ChatState {
  readonly messages: readonly ChatMessageData[]; // oldest -> newest, append-only
  readonly draft: string; // unsent input text; kept here so it survives closing the panel
  readonly isOpen: boolean;
  readonly fontSize: FontSize;
  readonly activeTab: ChatTab;
}

type Listener = (state: ChatState) => void;

const OWN_USERNAME = 'You';

export class ChatStore {
  private state: ChatState;
  private readonly listeners = new Set<Listener>();
  // A counter, not "highest id in the list": ids stay unique even if old messages are dropped later.
  private lastId: number;

  constructor(initialMessages: readonly ChatMessageData[]) {
    this.state = {messages: initialMessages, draft: '', isOpen: true, fontSize: 'normal', activeTab: 'chat'};
    this.lastId = Math.max(0, ...initialMessages.map((message) => message.id));
  }

  getState(): ChatState {
    return this.state;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  send(text: string): void {
    const trimmed = text.trim();
    if (trimmed === '') {
      return;
    }

    this.lastId += 1;
    const message: ChatMessageData = {
      id: this.lastId,
      username: OWN_USERNAME,
      text: trimmed,
      createdAt: new Date().toISOString(),
      isOwn: true
    };
    this.setState({...this.state, messages: [...this.state.messages, message], draft: ''});
  }

  setDraft(draft: string): void {
    if (draft !== this.state.draft) {
      this.setState({...this.state, draft});
    }
  }

  toggleFontSize(): void {
    const fontSize = this.state.fontSize === 'normal' ? 'large' : 'normal';
    this.setState({...this.state, fontSize});
  }

  open(): void {
    if (!this.state.isOpen) {
      this.setState({...this.state, isOpen: true});
    }
  }

  close(): void {
    if (this.state.isOpen) {
      this.setState({...this.state, isOpen: false});
    }
  }

  setTab(tab: ChatTab): void {
    if (tab !== this.state.activeTab) {
      this.setState({...this.state, activeTab: tab});
    }
  }

  private setState(state: ChatState): void {
    this.state = state;
    this.listeners.forEach((listener) => listener(state));
  }
}
