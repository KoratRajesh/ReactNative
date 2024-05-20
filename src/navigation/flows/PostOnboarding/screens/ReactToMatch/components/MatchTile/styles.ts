import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  iconButton: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    backgroundColor: colors._newColors.common.black + convertBase100ToHex(81),
    borderRadius: borderRadii['full'],
    height: dimensions[6],
    justifyContent: 'center',
    position: 'absolute',
    right: -dimensions[0.5],
    top: -dimensions[0.5],
  },
  wrapper: { position: 'relative' },
});

export default styles;
