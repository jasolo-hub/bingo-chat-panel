import {describe, expect, test} from 'vitest';
import {ExerciseApp} from '../../src/components';
import {sampleMessages} from '../../src/chat/sampleMessages';

describe('ExerciseApp', () => {
  test('mounts the chat panel with the sample messages', () => {
    const app = new ExerciseApp();

    const log = app.container.querySelector('[role="log"]');
    expect(log).not.toBeNull();
    expect(log?.querySelectorAll('li')).toHaveLength(sampleMessages.length);
    expect(log?.textContent).toContain(sampleMessages[0].text);
  });
});
