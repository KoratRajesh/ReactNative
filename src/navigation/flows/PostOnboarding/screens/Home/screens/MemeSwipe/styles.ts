import { StyleSheet } from 'react-native';
import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: {
    flex: 1,
    gap: dimensions[2],
    paddingVertical: dimensions[2],
  },
  religiousBeliefs: { alignSelf: 'center', aspectRatio: 1, height: 52 },
  wrapper: {
    flex: 1,
  },
});

export default styles;
