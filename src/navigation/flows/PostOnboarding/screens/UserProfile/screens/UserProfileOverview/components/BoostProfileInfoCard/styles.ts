import { colors, dimensions } from '@foundation';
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
    borderColor: colors.primary.blueShadesBlue_0,
    borderWidth: 1.2,
    height: 40,
    left: -8,
    width: 40,
  },
  cardWrap: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_0,
    borderRadius: 16,
    flexDirection: 'row',
    flex: 1,
    padding: dimensions[2],
  },
  infoText: {
    color: colors.background.arcticBlue,
    flex: 1,
  },
  profilePhoto: {
    borderRadius: 20,
    height: 40,
    width: 40,
  },
  timeLeft: {
    backgroundColor: colors.background.tidalGreen,
    borderRadius: 16,
  },
  timeLeftText: {
    color: colors.primary.yaleBlue,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
});

export default styles;
