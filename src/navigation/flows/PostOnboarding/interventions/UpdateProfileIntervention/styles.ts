import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  circleWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    flex: 1,
    height: 30,
    justifyContent: 'center',
    width: 30,
  },
  contentWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: dimensions[5],
    bottom: 50,
    overflow: 'hidden',
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[5],
    position: 'absolute',
    width: '100%',
  },
  descriptionText: {
    color: colors.typography.vampireBlack,
    paddingTop: 20,
    textAlign: 'center',
  },
  icon: {
    position: 'absolute',
  },
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
  },
  imageTile: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  imageWrapper: {
    aspectRatio: 1 / 1,
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,
    height: dimensions[20],
    padding: dimensions[1.5],
    width: dimensions[20],
  },
  outerWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.black + convertBase100ToHex(80),
    height: '100%',
    padding: dimensions[5],
    width: '100%',
  },
  progressText: {
    color: colors.primary.yaleBlue,
  },
  tagWrapper: {
    backgroundColor: colors.semantics.cosmicYellowYellow_1,
    borderColor: colors.semantics.cosmicYellowCosmicYellow,
    borderRadius: 20,
    borderWidth: borderWidths.thin,
    bottom: 0,
    paddingHorizontal: 6,
    paddingVertical: 2,
    position: 'absolute',
  },
  timerWrapper: {
    position: 'absolute',
    right: 12,
    top: 12,
  },
  topImageWrapper: {
    height: 140,
    width: Dimensions.get('screen').width - 40,
  },
  updateButton: {
    width: '100%',
  },
  waitaMinuteText: { color: colors.background.white },
  waitaMinuteTextWrap: { alignSelf: 'center', bottom: 4, position: 'absolute' },
});

export default styles;
