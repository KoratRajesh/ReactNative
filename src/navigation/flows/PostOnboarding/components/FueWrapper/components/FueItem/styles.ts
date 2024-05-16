import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const screenWidth = Dimensions.get('screen').width;

const styles = StyleSheet.create({
  lottieWrapper: {
    aspectRatio: 0.9,
    width: screenWidth,
  },
  metaTextWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    flex: 1,
    gap: dimensions[3],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
  text: { textAlign: 'center' },
});

export default styles;
