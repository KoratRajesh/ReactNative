import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const BUTTON_BACKGROUND_COLOR = '#136AA5';

const styles = StyleSheet.create({
  text: { color: colors.white },
  wrapper: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: BUTTON_BACKGROUND_COLOR,
    borderRadius: borderRadii['sm'],
    justifyContent: 'center',
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
});

export default styles;
