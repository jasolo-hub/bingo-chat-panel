import type {Player} from './types';

export class PlayerList {
  readonly element: HTMLUListElement;

  constructor(players: readonly Player[]) {
    this.element = document.createElement('ul');
    this.element.className = 'player-list';

    for (const player of players) {
      const name = document.createElement('span');
      name.className = 'player-list__name';
      name.textContent = player.name;

      const cards = document.createElement('span');
      cards.className = 'player-list__cards';
      cards.textContent = formatCards(player.cardsCount);

      const item = document.createElement('li');
      item.className = 'player-list__item';
      item.append(name, cards);
      this.element.appendChild(item);
    }
  }
}

function formatCards(count: number): string {
  return count === 1 ? '1 card' : `${count} cards`;
}
