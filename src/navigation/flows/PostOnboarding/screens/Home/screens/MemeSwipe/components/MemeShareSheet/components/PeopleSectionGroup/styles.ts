import { colors, dimensions, gridSystem } from '@foundation';

import { StyleSheet } from 'react-native';
import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors.common.white,
    elevation: 10,
    marginBottom: -16,
    paddingBottom: dimensions[4] + 16,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[4],
    shadowColor: colors.typography.vampireBlack + convertBase100ToHex(12),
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
    paddingTop: dimensions[5],
  },
  recentsSectionWrapper: {
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  sendWithCaptionButton: {
    alignItems: 'center',
    marginVertical: 8,
    padding: 4,
    width: '100%',
  },
});

export default styles;
