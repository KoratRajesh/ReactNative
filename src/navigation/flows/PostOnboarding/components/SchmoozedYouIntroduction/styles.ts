import { colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Dimensions, Platform, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors._newColors.common.black,
    opacity: 0.6,
  },
  divider: {
    backgroundColor: colors._newColors.others.blueL3,
    height: 1.2,
    marginTop: 8,
    width: '100%',
  },
  heartIcon: {
    alignSelf: 'center',
    position: 'absolute',
  },
  imageWrapper: {
    alignSelf: 'center',
    backgroundColor: colors._newColors.background.tidalGreen,
    borderRadius: 12,
    gap: dimensions[2],
    height: 220,
    paddingHorizontal: 12,
    paddingVertical: 12,
    position: 'absolute',
    top: 57 + (Dimensions.get('screen').width - 40) / 2 - 124,
    width: 199,
  },
  innerWrapper: {
    alignSelf: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: 12,

    bottom: 80,
    gap: dimensions[5],
    paddingHorizontal: 20,
    paddingVertical: 20,
    position: 'absolute',
    width: Dimensions.get('screen').width - 40,
  },
  lottie: {
    alignSelf: 'center',
    bottom: Platform.select({
      android: -2,
      ios: 6,
    }),
    height: 80,
    position: 'absolute',
    width: 80,
  },
  title: {
    alignSelf: 'center',
    color: colors._newColors.primary.yaleBlue,
  },
  tooltip: {
    alignSelf: 'center',
    bottom: 66,
    height: 20,
    position: 'absolute',
    width: 20,
  },
  wrapper: {
    backgroundColor: colors._newColors.common.black + convertBase100ToHex(70),
    height: '100%',
    width: '100%',
  },
});

export default styles;
