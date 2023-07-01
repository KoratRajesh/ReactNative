import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';

const styles = StyleSheet.create({
  blueWrapper: {
    backgroundColor: colors.coolMint4,
    borderColor: colors.coolMint2,
    borderWidth: borderWidths['normal'],
  },
  description: { color: colors.onyx },
  infoContentWrapper: {
    flex: 1,
    gap: dimensions[2],
  },
  infoWrapper: {
    alignContent: 'space-around',
    flexDirection: 'row',
    gap: dimensions[4],
  },
  inviteImage: {
    aspectRatio: 1 / 1,
    width: dimensions[15],
  },
  shadowWrapper: {
    elevation: 5,
    shadowColor: colors.black,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  title: { color: colors.black },
  wrapper: {
    backgroundColor: colors.white,
    borderRadius: borderRadii.md,
    gap: dimensions[2],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingVertical: dimensions[4],
  },
});

export default styles;
