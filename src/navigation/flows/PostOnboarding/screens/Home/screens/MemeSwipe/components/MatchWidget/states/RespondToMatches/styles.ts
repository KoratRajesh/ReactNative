import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1 / 1,
    flex: 1,
  },
  label: { flex: 1 },
  lottie: { height: dimensions[20] },
  lottieWrapper: {
    alignItems: 'center',
    height: dimensions[8],
    justifyContent: 'center',
    width: dimensions[17],
  },
});

export default styles;
