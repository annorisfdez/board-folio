import './styles/editorial.css';
import { BoardFolioApp } from './pages/AppShell';

const root = document.getElementById('app');
if (root) {
  new BoardFolioApp(root);
}
