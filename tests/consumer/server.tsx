import { renderToString } from 'react-dom/server';
import { Fixture } from './Fixture.js';
export const markup = renderToString(<Fixture />);
