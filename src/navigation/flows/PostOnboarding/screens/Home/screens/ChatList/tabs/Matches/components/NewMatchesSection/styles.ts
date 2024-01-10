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
  heading: { color: colors.vampireBlack },
  headingWrapper: { gap: dimensions[1] },
  list: { gap: dimensions[5] },
  listWrapper: {
    alignItems: 'flex-start',
    backgroundColor: colors.white,
    borderRadius: 16,
    width: '100%',
    zIndex: 2,
  },
  subHeading: { color: colors.onyx },
  titleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  wrapper: { gap: dimensions[5] },
});

export default styles;
