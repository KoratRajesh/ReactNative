import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  btnWrapper: { marginTop: 20 },
  lottie: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: dimensions[25],
  },
  text: {
    textAlign: 'center',
  },
  textWrapper: {
    gap: 12,
  },
  wrapper: { paddingHorizontal: 20 },
});

export default styles;
