import { ComponentMeta, ComponentStory } from '@storybook/react';

import { LinkText } from './LinkText';

type LinkTextType = typeof LinkText;

export default {
  title: 'components/Text',
  component: LinkText,
} as ComponentMeta<LinkTextType>;

export const Link: ComponentStory<LinkTextType> = (args) => (
  <LinkText {...args} />
);

Link.args = {
  children: "Go to Schmooze's official website",
  url: 'https://www.schmoozedating.com',
  variant: 'b2',
};
