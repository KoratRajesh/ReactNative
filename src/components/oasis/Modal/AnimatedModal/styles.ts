import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    backgroundColor: colors._newColors.common.black,
    opacity: 0.85,
    ...StyleSheet.absoluteFillObject,
  },
  image: { width: '100%' },
  wrapper: { alignItems: 'center', flex: 1, justifyContent: 'center' },
});

export default styles;
