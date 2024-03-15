import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  buttonWrapper: {
    bottom: 32,
    left: 0,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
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
