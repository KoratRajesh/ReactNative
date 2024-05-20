import { StyleSheet } from 'react-native';

import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors._newColors.common.black + convertBase100ToHex(60),
    flex: 1,
  },
});

export default styles;
