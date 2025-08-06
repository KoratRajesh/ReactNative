import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  arcWrap: {
    height: dimensions[14],
    width: '100%',
  },
  cardTopWrap: {
    gap: 12,
    height: '46%',
    justifyContent: 'flex-end',
    width: '100%',
  },
  gradientText: {
    overflow: 'visible',
  },
  headerImage: {
    bottom: 28,
    height: dimensions[40],
  },
  infoText: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  infoWrap: {
    gap: dimensions[7],
    height: '56%',
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
  introducing: {
    color: colors.typography.blueDisabled_2,
    textAlign: 'center',
  },
  shortcutCenterLogo: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderColor: colors.background.arcticBlue,
    borderRadius: 24,
    borderWidth: 6,
    bottom: -24,
    height: dimensions[22],
    position: 'absolute',
  },
  titleInfo: { gap: 12, width: '100%' },
  topGradientBg: StyleSheet.absoluteFillObject,
  wrapper: {
    flex: 1,
  },
});

export default styles;
