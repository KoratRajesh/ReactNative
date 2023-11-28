import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  icon: {
    height: dimensions[5],
    width: dimensions[5],
  },
  renderItemWrapper: {
    borderRadius: dimensions[2],
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[2],
  },
  wrapper: {
    gap: dimensions[3],
  },
});

export default styles;
