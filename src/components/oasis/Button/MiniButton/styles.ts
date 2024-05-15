import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  disabledWrapper: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.blueB1,
    borderRadius: borderRadii['sm'],
    justifyContent: 'center',
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  text: { color: colors.white },
  wrapper: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.deepDarkBlue,
    borderRadius: borderRadii['sm'],
    justifyContent: 'center',
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
});

export default styles;
