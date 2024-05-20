import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  imageWrapper: {
    aspectRatio: 303 / 332,
    flex: 1,
    width: '100%',
  },
  innerWrapper: {
    alignContent: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: 20,
    gap: 16,
    padding: 16,
    position: 'absolute',
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.black + convertBase100ToHex(60),
    flex: 1,
    padding: 20,
  },
});

export default styles;
