import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  lottie: {
    alignSelf: 'center',
    height: 80,
    width: 80,
  },
  text: { color: colors._newColors.common.white, marginTop: 12 },
  wrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors._newColors.common.black + convertBase100ToHex(60),
    flexDirection: 'column',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
});

export default styles;
