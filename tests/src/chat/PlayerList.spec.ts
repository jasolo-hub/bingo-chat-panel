import {describe, expect, test} from 'vitest';
import {PlayerList} from '../../../src/chat/PlayerList';
import type {Player} from '../../../src/chat/types';

const players: readonly Player[] = [
  {id: 1, name: 'Anna', cardsCount: 1},
  {id: 2, name: 'Ben', cardsCount: 3}
];

describe('PlayerList', () => {
  test('shows each player name with the number of cards, singular for one card', () => {
    const list = new PlayerList(players);
    const getTexts = (selector: string) =>
      Array.from(list.element.querySelectorAll(selector), (element) => element.textContent);

    // Each row is an <li> with two spans: the name, then the number of cards.
    expect(getTexts('li > span:first-child')).toEqual(['Anna', 'Ben']);
    expect(getTexts('li > span:last-child')).toEqual(['1 card', '3 cards']);
  });
});
