import { Dimensions, StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';
const screenHeight = Dimensions.get('screen').height;
const cardHeight = screenHeight - 200 - 140;
const styles = StyleSheet.create({
  circleWrapper: {
    alignItems: 'center',

    justifyContent: 'center',
  },
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
  },
  imageTile: {
    alignItems: 'center',
    alignSelf: 'center',
    position: 'absolute',
    top: -80,
  },
  imageWrapper: {
    aspectRatio: 1 / 1,
    backgroundColor: colors._newColors.common.white,
    borderRadius: borderRadii.full,

    height: dimensions[32],

    padding: dimensions[1.5],
    width: dimensions[32],
  },
  innerCard: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[5],
    height: cardHeight,
    marginTop: dimensions[17],
    paddingBottom: dimensions[5],
    paddingTop: dimensions[15],
  },
  section: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[4],
  },

  tagWrapper: {
    backgroundColor: colors._newColors.semantics.cosmicYellowYellow_1,
    borderRadius: 20,
    bottom: -2,
    paddingHorizontal: 12,
    paddingVertical: 4,
    position: 'absolute',
  },
});

export default styles;
