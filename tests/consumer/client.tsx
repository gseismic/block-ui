import { hydrateRoot } from 'react-dom/client';
import { Fixture } from './Fixture.js';
import 'block-ui/button/style.css';
import 'block-ui/input/style.css';
import 'block-ui/theme.css';

hydrateRoot(document.getElementById('root')!, <Fixture />, {
  onRecoverableError(error) { console.error('hydration 失败', error); },
});
