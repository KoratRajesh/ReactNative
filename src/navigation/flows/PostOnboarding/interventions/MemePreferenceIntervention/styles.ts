import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  contentWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    bottom: dimensions[8],
    gap: dimensions[6],
    overflow: 'hidden',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
    position: 'absolute',
    width: '100%',
  },
  imageTile: {
    alignItems: 'center',
    aspectRatio: 301 / 135,
    width: '100%',
  },
  infoText: {
    textAlign: 'center',
  },
  outerWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.black + convertBase100ToHex(80),
    height: '100%',
    padding: dimensions[5],
    width: '100%',
  },
});

export default styles;
