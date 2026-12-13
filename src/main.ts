import {ExerciseApp} from './components';
import './css/style.css';

const root = document.querySelector<HTMLElement>('#app');

if (!root) {
  throw new Error('App mount point not found');
}

const app = new ExerciseApp();
root.appendChild(app.container);
