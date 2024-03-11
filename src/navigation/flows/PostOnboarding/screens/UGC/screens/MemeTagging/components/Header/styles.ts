import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  innerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    justifyContent: 'flex-start',
    paddingHorizontal: dimensions[5],
  },
  wrapper: {
    gap: dimensions[4],
    paddingBottom: dimensions[6],
  },
});

export default styles;
