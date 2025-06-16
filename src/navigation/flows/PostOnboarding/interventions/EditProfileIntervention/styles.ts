import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  circleWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: dimensions[5],
    bottom: 50,
    overflow: 'hidden',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
    position: 'absolute',
    width: '100%',
  },
  descriptionText: {
    paddingVertical: dimensions[8],
    textAlign: 'center',
  },
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
  },
  imageTile: {
    alignItems: 'center',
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
});

export default styles;
