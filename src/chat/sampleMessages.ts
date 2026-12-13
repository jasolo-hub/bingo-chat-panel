import type {ChatMessageData} from './types';

const now = Date.now();
const minutesAgo = (minutes: number): string => new Date(now - minutes * 60 * 1000).toISOString();

export const sampleMessages: readonly ChatMessageData[] = [
  {
    id: 1,
    username: 'LuckyLucy',
    text: 'Good luck everyone!',
    createdAt: minutesAgo(12),
    isOwn: false
  },
  {
    id: 2,
    username: 'BingoBob',
    text: 'Two numbers away from a line already',
    createdAt: minutesAgo(9),
    isOwn: false
  },
  {
    id: 3,
    username: 'DaubQueen',
    text: 'Come on 88, two fat ladies!',
    createdAt: minutesAgo(7),
    isOwn: false
  },
  {
    id: 4,
    username: 'Marty77',
    text: 'Still waiting for number 7 all game, is anyone else stuck on one number?',
    createdAt: minutesAgo(4),
    isOwn: false
  },
  {id: 5, username: 'SunnySam', text: 'One number away!', createdAt: minutesAgo(2), isOwn: false},
  {id: 6, username: 'NanaJo', text: 'BINGO!', createdAt: minutesAgo(1), isOwn: false}
];
