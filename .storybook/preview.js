export const parameters = {
  actions: { argTypesRegex: '^on[A-Z].*' },
  backgrounds: {
    values: [
      {
        name: 'plain',
        value:
          '-webkit-gradient(linear, left top, left bottom, from(rgb(155, 231, 255)), to(rgb(142, 187, 255))) fixed',
      },
    ],
  },
  controls: {
    matchers: {
      color: /(background|color)$/i,
      date: /Date$/,
    },
  },
  layout: 'centered',
};
