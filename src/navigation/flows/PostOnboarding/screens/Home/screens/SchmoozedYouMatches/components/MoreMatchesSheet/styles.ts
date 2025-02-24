import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  lottie: {
    aspectRatio: 375 / 264,
    width: Dimensions.get('window').width,
  },
  text: {
    textAlign: 'center',
  },

  wrapper: {
    gap: 24,
    paddingBottom: 1,
    paddingTop: 8,
  },
});

export default styles;
