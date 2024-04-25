import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  leftIcon: { transform: [{ rotate: '180deg' }] },
  progressBarWrapper: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[2],
  },
  rightIcon: { marginLeft: 'auto' },
});

export default styles;
