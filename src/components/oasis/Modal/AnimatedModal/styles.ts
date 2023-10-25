import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    backgroundColor: colors.black,
    opacity: 0.75,
    ...StyleSheet.absoluteFillObject,
  },
  image: { aspectRatio: 1, position: 'absolute', width: '100%' },
  wrapper: { alignItems: 'center', flex: 1, justifyContent: 'center' },
});

export default styles;
