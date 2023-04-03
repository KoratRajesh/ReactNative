import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  fillerBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.tidalGreen,
    borderRadius: borderRadii['full'],
  },
  firstRing: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    backgroundColor: colors.darkOliveGreen + convertBase100ToHex(6),
    justifyContent: 'center',
  },
  fourthRing: {
    backgroundColor: colors.darkOliveGreen + convertBase100ToHex(20),
  },
  ring: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii['full'],
    padding: dimensions[7.5],
    width: '100%',
  },
  secondRing: {
    backgroundColor: colors.darkOliveGreen + convertBase100ToHex(10),
  },
  starsBackground: {
    aspectRatio: 1 / 1,
    flex: 1,
  },
  starsBackgroundWrapper: {
    aspectRatio: 1 / 1,
    position: 'absolute',
    width: '100%',
  },
  thirdRing: {
    backgroundColor: colors.darkOliveGreen + convertBase100ToHex(14),
  },
  wrapper: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii['full'],
    position: 'relative',
    width: '100%',
  },
});

export default styles;
