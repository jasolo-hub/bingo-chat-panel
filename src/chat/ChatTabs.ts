import type {ChatTab} from './types';

const tabs: readonly {readonly tab: ChatTab; readonly label: string}[] = [
  {tab: 'chat', label: 'Chat'},
  {tab: 'players', label: 'Player'}
];

// Fixed ids: this assumes there is only one chat panel on the page.
export function tabId(tab: ChatTab): string {
  return `chat-tab-${tab}`;
}

export function tabPanelId(tab: ChatTab): string {
  return `chat-tabpanel-${tab}`;
}

export class ChatTabs {
  readonly element: HTMLElement;
  private readonly buttons: HTMLButtonElement[];
  private activeIndex = 0;

  constructor(onSelect: (tab: ChatTab, fromClick: boolean) => void) {
    this.buttons = tabs.map(({tab, label}) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chat-tabs__tab';
      button.id = tabId(tab);
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', tabPanelId(tab));
      button.textContent = label;
      button.addEventListener('click', () => onSelect(tab, true));
      return button;
    });

    this.element = document.createElement('div');
    this.element.className = 'chat-tabs';
    this.element.setAttribute('role', 'tablist');
    this.element.setAttribute('aria-label', 'Chat sections');
    this.element.append(...this.buttons);
    this.element.addEventListener('keydown', (event) => {
      const target = getTargetIndex(event.key, this.activeIndex);
      if (target === null) {
        return;
      }
      event.preventDefault();
      onSelect(tabs[target].tab, false);
      this.buttons[target].focus();
    });
  }

  setActive(tab: ChatTab): void {
    this.activeIndex = tabs.findIndex((item) => item.tab === tab);
    this.buttons.forEach((button, index) => {
      const isActive = index === this.activeIndex;
      button.setAttribute('aria-selected', isActive ? 'true' : 'false');
      // Only the active tab is in the Tab order; the arrow keys move between the tabs.
      button.tabIndex = isActive ? 0 : -1;
    });
  }

  focusActive(): void {
    this.buttons[this.activeIndex].focus();
  }
}

function getTargetIndex(key: string, index: number): number | null {
  const last = tabs.length - 1;
  switch (key) {
    case 'ArrowRight':
      return index === last ? 0 : index + 1;
    case 'ArrowLeft':
      return index === 0 ? last : index - 1;
    case 'Home':
      return 0;
    case 'End':
      return last;
    default:
      return null;
  }
}
