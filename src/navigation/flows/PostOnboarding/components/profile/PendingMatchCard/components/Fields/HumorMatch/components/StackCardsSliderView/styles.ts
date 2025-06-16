import { borderRadii, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const { width } = Dimensions.get('window');
const HORIZONTAL_PADDING = 12;
const styles = StyleSheet.create({
  animatedContainerStyle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  animatedTextWrap: {
    margin: dimensions[3],
  },
  card: {
    alignItems: 'center',
    borderRadius: borderRadii.lg,
    height: '100%',
    justifyContent: 'center',
    marginHorizontal: HORIZONTAL_PADDING,
    overflow: 'hidden',
    position: 'absolute',
    width: width - 40 - HORIZONTAL_PADDING * 2,
  },
  cardsWrap: {
    alignItems: 'center',
    height: dimensions[25],
    overflow: 'hidden',
    position: 'absolute',
    width: width,
  },
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  progressBar: {
    height: '100%',
    top: -1,
    width: '100%',
  },
  progressContainer: {
    backgroundColor: colors.common.transparent,
    bottom: 0,
    height: dimensions[1],
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  shimmerLottie: {
    flex: 1,
    height: 30,
    width: '90%',
  },
  text: {
    color: colors.common.white,
  },
});

export default styles;
