import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  background: {
    ...StyleSheet.absoluteFillObject,
    height: '100%',
    width: '100%',
    zIndex: 0,
  },
  wrapper: {
    backgroundColor: colors._newColors.background.arcticBlue,
    flex: 1,
  },
});

export default styles;
