import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  disabledGradientWrapper: { backgroundColor: colors.dGray },
  wrapper: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    borderRadius: borderRadii['full'],
    height: dimensions[10],
    justifyContent: 'center',
  },
});

export default styles;
