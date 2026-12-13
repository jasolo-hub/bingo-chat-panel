export class ExerciseApp {
  readonly container: HTMLDivElement;

  constructor() {
    this.container = document.createElement('div');
    this.container.classList.add('exerciseApp');
    this.container.textContent = 'Your chat panel goes here.';
  }
}
