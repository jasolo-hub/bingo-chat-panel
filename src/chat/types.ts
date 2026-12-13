export type FontSize = 'normal' | 'large';

export type ChatTab = 'chat' | 'players';

export interface ChatMessageData {
  readonly id: number;
  readonly username: string;
  readonly text: string;
  readonly createdAt: string; // ISO 8601
  readonly isOwn: boolean;
}

export interface Player {
  readonly id: number;
  readonly name: string;
  readonly cardsCount: number; // number of bingo cards the player holds
}
