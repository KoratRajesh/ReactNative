import { Dimensions, StyleSheet } from 'react-native';
import { colors, dimensions, gridSystem } from '@foundation';

import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  captionWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.common.black + convertBase100ToHex(60),
    bottom: 0,
    height: Dimensions.get('screen').height * 0.25,
    justifyContent: 'flex-start',
    left: 0,
    paddingHorizontal: 20,
    paddingTop: 40,
    position: 'absolute',
    right: 0,
    width: '100%',
  },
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
