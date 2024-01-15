import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.black,
    opacity: 0.2,
  },
  ftuInnerWrapper: {
    backgroundColor: colors.white,
    borderRadius: 20,
    gap: 24,
    padding: 16,
  },
  ftuLottie: { flex: 1 },
  ftuLottieWrapper: {
    aspectRatio: 0.82,
    borderRadius: 12,
    overflow: 'hidden',
    width: '100%',
  },
  ftuModalWrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 32,
    paddingHorizontal: 20,
  },
});

export default styles;
