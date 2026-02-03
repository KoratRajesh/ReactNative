import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Dimensions, StyleSheet } from 'react-native';
const WINDOW_HEIGHT = Dimensions.get('window').height;
const WINDOW_WIDTH = Dimensions.get('window').width;
const styles = StyleSheet.create({
  lottie: {
    alignSelf: 'center',
    height: 80,
    width: 80,
  },
  text: { color: colors.common.white, marginTop: 12 },
  wrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.common.black + convertBase100ToHex(80),
    flex: 1,
    flexDirection: 'column',
    height: WINDOW_HEIGHT,
    justifyContent: 'center',
    width: WINDOW_WIDTH,
  },
});

export default styles;
