import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  caption: {
    color: colors._newColors.typography.vampireBlack,
    textAlign: 'center',
  },
  contentWrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[7],
    marginTop: dimensions[15],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  headerTextWrapper: {
    alignItems: 'center',
    flex: 1,
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingLeft: gridSystem.screenGrid.horizontalPadding,
    paddingRight: gridSystem.screenGrid.horizontalPadding,
    width: '100%',
  },
  innerWrapper: {
    flex: 1,
    gap: dimensions[6],
  },
  timerIcon: {
    aspectRatio: 1 / 1,
    width: dimensions[4],
  },
  timerText: { color: colors._newColors.primary.yaleBlue },
  timerWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: 20,
    flexDirection: 'row',
    gap: dimensions[2],
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
  },
});

export default styles;
