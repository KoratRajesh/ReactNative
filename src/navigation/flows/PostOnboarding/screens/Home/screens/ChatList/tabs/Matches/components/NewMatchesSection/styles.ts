import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';
const styles = StyleSheet.create({
  countBadge: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    backgroundColor: colors.aquamarineGreenExtraLight,
    borderRadius: borderRadii['full'],
    justifyContent: 'center',
    width: dimensions[4],
  },
  heading: { color: colors._newColors.typography.vampireBlack },
  headingWrapper: { gap: dimensions[1], paddingHorizontal: 20 },
  list: { gap: dimensions[5], paddingLeft: 20, paddingRight: 20 },
  listWrapper: {
    alignItems: 'flex-start',
    backgroundColor: colors._newColors.background.arcticBlue,
    borderRadius: 16,
    width: '100%',
  },
  subHeading: { color: colors._newColors.typography.onyx },
  titleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  wrapper: { flex: 1, gap: dimensions[5] },
});

export default styles;
