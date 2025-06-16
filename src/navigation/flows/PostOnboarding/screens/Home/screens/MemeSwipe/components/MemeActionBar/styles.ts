import { colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  actionBar: {
    bottom: dimensions[2],
    paddingRight: dimensions[1],
    position: 'absolute',
    right: 0,
  },
  actionButtons: {
    alignItems: 'center',
    gap: dimensions[3],
    marginLeft: 'auto',
  },
  buttonIcon: {
    aspectRatio: 1,
    height: 26,
  },
  buttonWrapper: {
    alignItems: 'center',
    aspectRatio: 1,
    gap: dimensions[1],
    justifyContent: 'center',
    padding: dimensions[1],
  },
  countText: {
    color: colors.common.white,
    textShadowColor: colors.common.black + convertBase100ToHex(50),
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 2.8,
  },
});

export default styles;
