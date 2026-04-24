import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Platform, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  blurViewWrap: {
    backgroundColor:
      Platform.OS === 'ios'
        ? colors.common.black + convertBase100ToHex(11)
        : undefined,
    bottom: 0,
    left: 0,
    padding: 16,
    position: 'absolute',
    right: 0,
  },
  boostIcon: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    borderWidth: 2,
    height: 40,
    left: -8,
  },
  cardWrap: {
    alignItems: 'center',
    borderRadius: 16,
    flexDirection: 'row',
    flex: 1,
    padding: dimensions[2],
  },
  infoText: {
    flex: 1,
  },
  profilePhoto: {
    borderRadius: 20,
    height: 40,
    width: 40,
  },
  timeLeft: {
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: dimensions[1],
    padding: 4,
  },
  withOutBlurView: {
    bottom: 0,
    left: 0,
    padding: 16,
    position: 'absolute',
    right: 0,
  },
});

export default styles;
