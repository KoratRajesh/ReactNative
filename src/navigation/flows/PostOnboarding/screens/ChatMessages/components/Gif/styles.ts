import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const CARD_RADIUS = borderRadii['md'];
const CARD_PADDING = dimensions[2];

const styles = StyleSheet.create({
  gifCover: { ...StyleSheet.absoluteFillObject },
  gifSignWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.black + convertBase100ToHex(40),
    borderRadius: 20,
    bottom: 4,
    left: 4,
    padding: 4,
    position: 'absolute',
  },
  media: {
    aspectRatio: 1 / 1,
    borderRadius: CARD_RADIUS - CARD_PADDING,
    overflow: 'hidden',
    width: '100%',
  },
});

export default styles;
