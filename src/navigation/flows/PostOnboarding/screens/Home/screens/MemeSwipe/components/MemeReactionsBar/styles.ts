import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  actionBar: {
    alignSelf: 'center',
    bottom: dimensions[4],
    position: 'absolute',
  },
  actionButtons: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[6],
    marginLeft: 'auto',
  },
  buttonIcon: {
    aspectRatio: 1,
    height: 26,
  },
  buttonWrapper: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.common.black + convertBase100ToHex(20),
    borderRadius: borderRadii.full,
    justifyContent: 'center',
    padding: dimensions[2],
  },
  countText: {
    color: colors.common.white,
    textShadowColor: colors.common.black + convertBase100ToHex(50),
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 2.8,
  },
  lottie: {
    height: dimensions[7],
    width: dimensions[7],
  },
});

export default styles;
