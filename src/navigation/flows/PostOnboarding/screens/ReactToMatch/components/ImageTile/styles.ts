import { Dimensions, StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const IMAGE_RADIUS = borderRadii['sm'];
const CARD_PADDING = dimensions[2];
const styles = StyleSheet.create({
  image: {
    borderRadius: IMAGE_RADIUS,
    height: '100%',
  },
  wrapper: {
    aspectRatio: 142 / 152,
    backgroundColor: colors._newColors.background.arcticBlue,
    borderRadius: IMAGE_RADIUS + CARD_PADDING,
    height: (Dimensions.get('screen').width * 5) / 12,
    padding: CARD_PADDING,
  },
});

export default styles;
