import {ChatPanel} from './chat/ChatPanel';
import {ChatStore} from './chat/chatStore';
import {sampleMessages} from './chat/sampleMessages';
import {samplePlayers} from './chat/samplePlayers';

export class ExerciseApp {
  readonly container: HTMLDivElement;

  constructor() {
    this.container = document.createElement('div');
    this.container.classList.add('exerciseApp');

    const store = new ChatStore(sampleMessages);
    this.container.appendChild(new ChatPanel(store, samplePlayers).element);
  }
}
