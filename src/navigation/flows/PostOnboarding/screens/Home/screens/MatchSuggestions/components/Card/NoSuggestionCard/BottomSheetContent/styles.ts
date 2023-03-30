import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: {
    gap: dimensions[5],
    width: '100%',
  },
  section: { gap: dimensions[5] },
  sliderWrapper: { gap: dimensions[2] },
  switchLabel: {
    color: colors.onyx,
    flex: 1,
  },
  switchWrapper: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: dimensions[4],
  },
  wrapper: {
    alignItems: 'center',
    gap: dimensions[6],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[2],
  },
});

export default styles;
