import { hydrateRoot } from 'react-dom/client';
import { Fixture } from './Fixture.js';
import 'block-ui/button/style.css';
import 'block-ui/input/style.css';
import 'block-ui/card/style.css';
import 'block-ui/search-field/style.css';
import 'block-ui/icon-button/style.css';
import 'block-ui/button-group/style.css';
import 'block-ui/link/style.css';
import 'block-ui/icon/style.css';
import 'block-ui/text/style.css';
import 'block-ui/heading/style.css';
import 'block-ui/stack/style.css';
import 'block-ui/grid/style.css';
import 'block-ui/divider/style.css';
import 'block-ui/image/style.css';
import 'block-ui/avatar/style.css';
import 'block-ui/badge/style.css';
import 'block-ui/tag/style.css';
import 'block-ui/textarea/style.css';
import 'block-ui/checkbox/style.css';
import 'block-ui/radio-group/style.css';
import 'block-ui/switch/style.css';
import 'block-ui/select/style.css';
import 'block-ui/password-input/style.css';
import 'block-ui/date-input/style.css';
import 'block-ui/number-input/style.css';
import 'block-ui/time-input/style.css';
import 'block-ui/form-field/style.css';
import 'block-ui/form/style.css';
import 'block-ui/breadcrumb/style.css';
import 'block-ui/tabs/style.css';
import 'block-ui/pagination/style.css';
import 'block-ui/theme.css';

hydrateRoot(document.getElementById('root')!, <Fixture />, {
  onRecoverableError(error) { console.error('hydration 失败', error); },
});
