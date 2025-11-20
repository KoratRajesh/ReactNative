import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  cardFrame: { borderWidth: 0 },
  headerImage: {
    aspectRatio: 359 / 324,
    position: 'absolute',
    width: '100%',
  },
  icon: {
    aspectRatio: 1,
    height: dimensions[20],
    marginBottom: 10,
  },
  infoText: {
    color: colors.background.white,
    textAlign: 'center',
  },
  infoWrap: {
    alignItems: 'center',
    bottom: dimensions[5],
    gap: dimensions[5],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
    position: 'absolute',
  },
  introducingText: {
    color: colors.greenShades.greenDull1,
  },
  progressBar: {
    backgroundColor: colors.background.tidalGreen,
    height: '100%',
  },
  progressContainer: {
    backgroundColor: colors.common.transparent,
    height: dimensions[1.5],
    left: 0,
    position: 'absolute',
    right: 0,
  },
  shortCutTitle: {
    color: colors.background.tidalGreen,
  },
  topGradientBg: StyleSheet.absoluteFillObject,
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    flex: 1,
    gap: dimensions[8],
  },
});

export default styles;
