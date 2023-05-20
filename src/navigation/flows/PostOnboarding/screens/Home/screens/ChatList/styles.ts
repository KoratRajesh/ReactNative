import { Platform, StyleSheet } from 'react-native';

import { convertBase100ToHex } from '@utils';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderColor: colors.onyx,
    borderRadius: borderRadii['lg'],
    borderWidth: borderWidths['normal'],
    flex: 1,
    gap: dimensions[4],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingVertical: dimensions[3],
  },
  csButton: {
    aspectRatio: 1 / 1,
    backgroundColor: colors.white,
    borderRadius: borderRadii['full'],
    bottom: dimensions[4],
    elevation: 10,
    height: dimensions[13],
    position: 'absolute',
    right: dimensions[4],
    shadowColor: Platform.select({
      ios: colors.black + convertBase100ToHex(24),
      android: colors.black + convertBase100ToHex(70),
    }),
    shadowOffset: {
      height: 1,
      width: 0,
    },
    shadowOpacity: 1,
    shadowRadius: 6,
  },
  csButtonImage: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii['full'],
    flex: 1,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    justifyContent: 'space-between',
    width: '100%',
  },
  headingWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  tabSwitcherWrapper: { paddingVertical: dimensions[2] },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
    paddingBottom: dimensions[5.5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
