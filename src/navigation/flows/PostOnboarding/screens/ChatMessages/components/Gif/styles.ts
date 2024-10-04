import { borderRadii, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const CARD_RADIUS = borderRadii['md'];
const CARD_PADDING = dimensions[2];

const styles = StyleSheet.create({
  gifCover: { ...StyleSheet.absoluteFillObject },
  media: {
    aspectRatio: 1 / 1,
    borderRadius: CARD_RADIUS - CARD_PADDING,
    overflow: 'hidden',
    width: '100%',
  },
});

export default styles;
