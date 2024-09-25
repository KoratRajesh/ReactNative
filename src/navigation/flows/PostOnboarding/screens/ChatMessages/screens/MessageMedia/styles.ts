import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem } from '@foundation';
import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    position: 'absolute',
    width: '100%',
  },
  image: {
    flex: 1,
    width: '100%',
  },
  mediaWrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  videoControlWrapper: {
    alignItems: 'center',
    backgroundColor: colors.typography.vampireBlack + convertBase100ToHex(40),
    bottom: 0,
    flexDirection: 'row',
    height: 80,
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    position: 'absolute',
    width: '100%',
  },
  wrapper: {
    backgroundColor: colors.typography.vampireBlack,
    flex: 1,
    gap: dimensions[2.5],
  },
});

export default styles;
