import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  lottie: {
    alignSelf: 'center',
    height: dimensions[50],
    width: dimensions[50],
  },
  text: { color: colors.typography.blueDisabled_2, textAlign: 'center' },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
    justifyContent: 'center',
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
