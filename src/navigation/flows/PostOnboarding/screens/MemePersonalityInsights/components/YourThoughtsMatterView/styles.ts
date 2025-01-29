import { borderRadii, colors } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.common.white + convertBase100ToHex(8),
    borderRadius: borderRadii.lg,
  },
});

export default styles;
