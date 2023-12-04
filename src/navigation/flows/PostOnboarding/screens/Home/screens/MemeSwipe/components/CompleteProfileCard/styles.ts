import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  circleWrapper: {
    alignItems: 'center',

    justifyContent: 'center',
  },
  contentWrapper: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    bottom: 50,
    gap: dimensions[3],
    padding: dimensions[5],
    position: 'absolute',
    width: '100%',
  },
  descriptionText: {
    color: colors.onyxBlue,
    marginTop: dimensions[3],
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
    backgroundColor: colors.white,
    borderRadius: borderRadii.full,

    height: dimensions[32],

    padding: dimensions[1.5],
    width: dimensions[32],
  },
  outerWrapper: {
    alignItems: 'center',
    backgroundColor: colors.black + convertBase100ToHex(80),
    height: '100%',
    padding: dimensions[5],

    width: '100%',
  },

  tagWrapper: {
    backgroundColor: colors.sunYellow,
    borderRadius: 20,
    bottom: 0,
    paddingHorizontal: 12,
    paddingVertical: 4,
    position: 'absolute',
  },
});

export default styles;
