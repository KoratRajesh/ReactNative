import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors._newColors.common.white,
    bottom: 0,
    left: 0,
    paddingBottom: 32,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: 12,
    position: 'absolute',
    right: 0,
  },
  extraTextSection: {
    flexDirection: 'column',
    gap: dimensions[2],
  },
  genderSection: { flexDirection: 'column', gap: dimensions[3] },
  title: {
    textAlign: 'left',
  },
  wrapper: {
    gap: dimensions[10],
  },
});

export default styles;
