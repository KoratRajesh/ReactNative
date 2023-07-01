import { StyleSheet } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors.white,
    bottom: 0,
    elevation: 10,
    left: 0,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[4],
    position: 'absolute',
    right: 0,
    shadowColor: colors.vampireBlack + convertBase100ToHex(12),
    shadowOffset: {
      height: -6,
      width: 2,
    },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  contentWrapper: {
    flex: 1,
    gap: dimensions[6],
    paddingVertical: dimensions[5],
  },
  recentsSectionWrapper: {
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
