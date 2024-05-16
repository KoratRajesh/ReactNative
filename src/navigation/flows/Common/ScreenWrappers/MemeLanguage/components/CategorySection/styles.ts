import { StyleSheet } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { borderRadii, colors, dimensions, stroke } from '@foundation';

const DIVIDER_COLOR = '#A7CFEB';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: DIVIDER_COLOR,
    height: stroke['md'],
    width: '100%',
  },
  newChipWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.semantics.cinnamonRed,
    borderRadius: 20,
    justifyContent: 'center',
    padding: 2,
    width: 36,
  },
  tile: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: dimensions[4],
  },
  tileLabel: { color: colors._newColors.typography.onyx },
  wrapper: {
    backgroundColor: colors.cardColor,
    borderRadius: borderRadii['lg'],
    paddingBottom: dimensions[1],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[5],
    shadowColor: colors.black + convertBase100ToHex(12),
    shadowOffset: {
      height: 0,
      width: 0,
    },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
});

export default styles;
