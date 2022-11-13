import { create } from '@storybook/theming';

import logo from './assets/logo.png';

export default create({
  base: 'light',
  brandImage: logo,
  brandTarget: '_blank',
  brandTitle: 'Schmooze',
  brandUrl: 'https://schmoozedating.com/',
});
