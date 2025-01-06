import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  lottie: {
    aspectRatio: 375 / 233,
    width: Dimensions.get('window').width,
  },
  text: {
    paddingHorizontal: 20,
    textAlign: 'center',
  },
  wrapper: {
    paddingBottom: 36,
    paddingTop: 8,
  },
});

export default styles;
