import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    flex: 1,
    justifyContent: 'center',
  },
  innerView: {
    alignItems: 'center',
    backgroundColor: colors.common.white + convertBase100ToHex(0.5),
    flex: 1,
    justifyContent: 'center',
  },
  svgContainer: {
    backgroundColor: colors.common.transparent,
  },
});

export default styles;
