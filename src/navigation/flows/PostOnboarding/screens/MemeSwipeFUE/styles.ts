import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';
const screenWidth = Dimensions.get('screen').width;

const styles = StyleSheet.create({
  bottomWrapper: {
    alignItems: 'center',
    backgroundColor: colors.white,
    flexDirection: 'row',
    gap: dimensions[8],
    justifyContent: 'space-between',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
    width: '100%',
  },
  leftIcon: { transform: [{ rotate: '180deg' }] },
  lottieWrapper: {
    aspectRatio: 0.86,
    width: screenWidth,
  },
  metaTextWrapper: {
    alignItems: 'center',
    backgroundColor: colors.white,
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
  progressBarWrapper: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  text: { textAlign: 'center' },
  welcomeText: { alignSelf: 'center', marginBottom: dimensions[3] },
});

export default styles;
