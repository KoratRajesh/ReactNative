import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  caption: {
    color: colors.vampireBlack,
    textAlign: 'center',
  },
  contentWrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[5],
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
    paddingRight: gridSystem.screenGrid.horizontalPadding + dimensions[8],
    width: '100%',
  },
  innerWrapper: {
    flex: 1,
    gap: dimensions[6],
  },
  inputWrapper: { paddingHorizontal: gridSystem.screenGrid.horizontalPadding },
  timerIcon: {
    aspectRatio: 1 / 1,
    width: dimensions[4],
  },
  timerText: { color: colors.trexPurple },
  timerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
  },
});

export default styles;
