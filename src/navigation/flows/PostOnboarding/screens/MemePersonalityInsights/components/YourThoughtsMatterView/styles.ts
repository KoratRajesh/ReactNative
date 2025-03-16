import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  emptyDataWrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[7],
    justifyContent: 'center',
  },
  piLottie: {
    height: 200,
    width: 160,
  },
  piLottieWrap: {
    backgroundColor: colors.red,
    borderRadius: borderRadii.lg,
    overflow: 'hidden',
  },
  title: { color: colors.common.white, textAlign: 'center' },
  titleImage: {
    aspectRatio: 260 / 40,
    height: 40,
    marginBottom: dimensions[3],
  },
  wrapper: {
    backgroundColor: colors.common.white + convertBase100ToHex(8),
    borderRadius: borderRadii.lg,
  },
});

export default styles;
