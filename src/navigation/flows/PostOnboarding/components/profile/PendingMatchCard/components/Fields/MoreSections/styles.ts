import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  icon: {
    height: dimensions[5],
    width: dimensions[5],
  },
  renderItemWrapper: {
    borderRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[1],
    padding: dimensions[3],
  },
  wrapper: {
    gap: dimensions[3],
    paddingLeft: dimensions[5],
    paddingRight: dimensions[5],
  },
});

export default styles;
