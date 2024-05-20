import { StyleSheet } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors._newColors.common.white,
    elevation: 10,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingVertical: dimensions[4],
    shadowColor:
      colors._newColors.typography.vampireBlack + convertBase100ToHex(12),
    shadowOffset: {
      height: -6,
      width: 2,
    },
    shadowOpacity: 1,
    shadowRadius: 8,
    width: '100%',
  },
  contentWrapper: {
    flex: 1,
    gap: dimensions[3],
    paddingVertical: dimensions[5],
  },
  recentsSectionWrapper: {
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
