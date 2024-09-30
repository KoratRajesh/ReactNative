import { StyleSheet } from 'react-native';
import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  option: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  wrapper: {
    gap: 20,
    padding: 20,
  },
});

export default styles;
