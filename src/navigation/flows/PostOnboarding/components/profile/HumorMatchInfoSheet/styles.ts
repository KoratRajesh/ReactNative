import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: {
    alignItems: 'center',
    gap: dimensions[4],
  },
  stamp: {
    aspectRatio: 1 / 1,
    height: dimensions[20],
  },
  text: {
    color: colors.onyx,
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    gap: dimensions[5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[2],
  },
});

export default styles;
