import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  wrapper: {
    bottom: dimensions[5],
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: dimensions[5],
    position: 'absolute',
    right: 0,
  },
});

export default styles;
