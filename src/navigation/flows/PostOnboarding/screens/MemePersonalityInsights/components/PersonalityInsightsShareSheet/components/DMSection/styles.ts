import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  footerWrapper: {
    paddingBottom: dimensions[4],
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  listWrapper: {
    gap: dimensions[2.5],
    paddingBottom: 4,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  moreButton: {
    alignItems: 'center',
    backgroundColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.full,
    height: dimensions[10],
    justifyContent: 'center',
    width: dimensions[10],
  },
  moreButtonWrap: {
    alignItems: 'center',
    gap: dimensions[2],
  },
  seeAllText: {
    color: colors.typography.onyx,
  },
  wrapper: {
    gap: dimensions[2],
  },
});

export default styles;
