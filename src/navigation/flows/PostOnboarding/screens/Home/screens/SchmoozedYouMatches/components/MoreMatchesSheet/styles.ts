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
    gap: 4,
    paddingBottom: 8,
    paddingTop: 0,
  },
});

export default styles;
