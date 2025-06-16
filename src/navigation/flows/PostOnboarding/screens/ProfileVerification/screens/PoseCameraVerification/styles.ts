import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  copyHandGeture: {
    color: colors.background.tidalGreen,
  },
  fallbackWrap: {
    height: 52,
    left: Dimensions.get('screen').width / 2 - 26,
    position: 'absolute',
    top: 56,
    width: 52,
  },
  gestureChip: {
    alignSelf: 'center',
    backgroundColor: colors.common.black,
    borderColor: colors.background.tidalGreen,
    borderRadius: dimensions[2],
    borderWidth: 1.2,
    left: '30%',
    padding: 8,
    position: 'absolute',
    top: -36,
  },
  infoImage: {
    borderRadius: borderRadii['sm'],
    height: 112,
    width: 80,
  },
  infoImageWrap: { flexDirection: 'row', padding: 16 },
  infoWrap: {
    backgroundColor: colors.common.black + convertBase100ToHex(80),
    bottom: 0,
    flexDirection: 'row',
    position: 'absolute',
    width: '100%',
  },
  insideWrap: {
    backgroundColor: colors.common.black + convertBase100ToHex(80),
    height: 92,
    position: 'absolute',
    width: '100%',
  },
  shutterImage: {
    height: 52,
    width: 52,
  },
  takePhoto: {
    height: 52,
    left: Dimensions.get('screen').width / 2 - 26,
    position: 'absolute',
    top: 46,
    width: 52,
  },
  topButtom: { left: 20, top: 40 },
  wrapper: {
    flex: 1,
  },
});

export default styles;
