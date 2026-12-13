import {describe, expect, test} from 'vitest';
import {ExerciseApp} from '../../src/components';

describe('ExerciseApp', () => {
  test('renders the starter placeholder', () => {
    const app = new ExerciseApp();

    expect(app.container.textContent).toBe('Your chat panel goes here.');
  });
});
