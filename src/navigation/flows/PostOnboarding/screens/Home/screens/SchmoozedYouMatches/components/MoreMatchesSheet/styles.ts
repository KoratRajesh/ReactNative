import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonContainer: { paddingHorizontal: 20 },
  content: { gap: 20 },
  lottie: {
    aspectRatio: 375 / 264,
    width: Dimensions.get('window').width,
  },
  text: { textAlign: 'center' },
  textContainer: { alignSelf: 'center', paddingHorizontal: 20 },
});

export default styles;
