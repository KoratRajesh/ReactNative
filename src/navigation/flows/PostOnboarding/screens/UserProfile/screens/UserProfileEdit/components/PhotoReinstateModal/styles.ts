import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  rejectedModalWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors._newColors.common.black + convertBase100ToHex(40),
    flex: 1,
    justifyContent: 'center',
    padding: dimensions[5],
  },
  verificationRejectionImage: {
    alignSelf: 'center',
    aspectRatio: 1 / 1,
    borderRadius: borderRadii['full'],
  },
});

export default styles;
