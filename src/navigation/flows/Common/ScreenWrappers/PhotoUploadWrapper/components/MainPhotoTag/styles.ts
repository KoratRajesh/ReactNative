import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  text: {
    color: colors.common.white,
  },
  wrapper: {
    backgroundColor: colors.typography.vampireBlack + convertBase100ToHex(55),
    borderRadius: borderRadii.full,
    overflow: 'hidden',
    padding: dimensions[1],
  },
});

export default styles;
