import {ChatInput} from './ChatInput';
import {ChatMessages} from './ChatMessages';
import {ChatTabs, tabId, tabPanelId} from './ChatTabs';
import {createIcon, createIconButton} from './icons';
import {PlayerList} from './PlayerList';
import type {ChatState, ChatStore} from './chatStore';
import type {ChatTab, Player} from './types';

export class ChatPanel {
  readonly element: HTMLElement;
  private readonly openButton: HTMLButtonElement;
  private readonly section: HTMLElement;
  private readonly tabs: ChatTabs;
  private readonly chatPage: HTMLDivElement;
  private readonly playersPage: HTMLDivElement;
  private readonly input: ChatInput;
  private readonly messages: ChatMessages;
  private wasOpen: boolean;

  constructor(store: ChatStore, players: readonly Player[]) {
    this.input = new ChatInput({
      onSend: (text) => store.send(text),
      onDraftChange: (text) => store.setDraft(text),
      onToggleFontSize: () => store.toggleFontSize()
    });
    this.messages = new ChatMessages();
    this.tabs = new ChatTabs((tab, fromClick) => {
      store.setTab(tab);
      // A click means the user wants to use the page; arrow keys keep focus on the tabs (ARIA tabs pattern).
      if (fromClick && tab === 'chat') {
        this.input.focus();
      }
    });

    const openText = document.createElement('span');
    openText.textContent = 'Open chat';

    this.openButton = document.createElement('button');
    this.openButton.type = 'button';
    this.openButton.className = 'chat__open';
    this.openButton.append(createIcon('chat'), openText);
    this.openButton.addEventListener('click', () => store.open());

    const hideButton = createIconButton('hide', 'Hide chat');
    hideButton.addEventListener('click', () => store.close());

    const header = document.createElement('div');
    header.className = 'chat__header';
    header.append(this.tabs.element, hideButton);

    this.chatPage = createTabPanel('chat');
    this.chatPage.append(this.input.element, this.messages.element);

    this.playersPage = createTabPanel('players');
    this.playersPage.classList.add('chat__page--players');
    // The page has nothing focusable inside, so without this keyboard users could not reach and scroll it.
    this.playersPage.tabIndex = 0;
    this.playersPage.appendChild(new PlayerList(players).element);

    this.section = document.createElement('section');
    this.section.className = 'chat__panel';
    this.section.setAttribute('aria-label', 'Chat');
    this.section.append(header, this.chatPage, this.playersPage);

    this.element = document.createElement('div');
    this.element.className = 'chat';
    this.element.append(this.openButton, this.section);

    const initialState = store.getState();
    this.wasOpen = initialState.isOpen;
    this.render(initialState);
    store.subscribe((state) => this.render(state));
  }

  private render({messages, draft, isOpen, fontSize, activeTab}: ChatState): void {
    this.section.hidden = !isOpen;
    this.openButton.hidden = isOpen;
    this.section.dataset.fontSize = fontSize;
    // The pages are only hidden, never rebuilt, so the draft and the scroll positions survive a tab switch.
    this.tabs.setActive(activeTab);
    this.chatPage.hidden = activeTab !== 'chat';
    this.playersPage.hidden = activeTab !== 'players';
    this.input.setFontSize(fontSize);
    this.input.setDraft(draft);
    this.messages.render(messages);

    // The control that had focus has just been hidden; without this a keyboard user's focus is lost.
    if (isOpen !== this.wasOpen) {
      if (isOpen && activeTab === 'chat') {
        this.input.focus();
      } else if (isOpen) {
        // The text input is hidden on the other tab.
        this.tabs.focusActive();
      } else {
        this.openButton.focus();
      }
    }
    this.wasOpen = isOpen;
  }
}

function createTabPanel(tab: ChatTab): HTMLDivElement {
  const page = document.createElement('div');
  page.className = 'chat__page';
  page.id = tabPanelId(tab);
  page.setAttribute('role', 'tabpanel');
  page.setAttribute('aria-labelledby', tabId(tab));
  return page;
}
