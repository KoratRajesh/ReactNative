import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[2],
  },
  loader: {
    alignSelf: 'center',
    height: 80,
    width: 80,
  },
  pin: {
    bottom: 8,
    left: 8,
    position: 'absolute',
  },
  playButton: {
    aspectRatio: 1,
    height: 32,
    position: 'absolute',
  },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
  },
});

export default styles;
