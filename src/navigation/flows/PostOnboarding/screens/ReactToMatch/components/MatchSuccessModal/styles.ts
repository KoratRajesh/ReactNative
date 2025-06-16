import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  caption: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  contentWrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[7],
    marginTop: dimensions[5],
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
  timerTextblue: { color: colors.primary.yaleBlue },
  timerTextgreen: { color: colors.greenShades.gShadesGreen_3 },
  timerWrapper: {
    alignItems: 'center',
    borderRadius: 20,
    flexDirection: 'row',
    gap: dimensions[2],
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[15],
  },
});

export default styles;
