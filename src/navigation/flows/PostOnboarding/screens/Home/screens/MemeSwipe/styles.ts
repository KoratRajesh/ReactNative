import { StyleSheet } from 'react-native';
import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: {
    flex: 1,
    gap: dimensions[1.5],
    paddingBottom: dimensions[16],
    paddingTop: dimensions[1.5],
  },
  religiousBeliefs: { alignSelf: 'center', aspectRatio: 1, height: 52 },
  wrapper: {
    flex: 1,
  },
});

export default styles;
