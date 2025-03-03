import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  moreButton: {
    transform: [{ rotate: '-90deg' }],
  },
  titleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  wrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingLeft: dimensions[5],
    paddingRight: dimensions[3],
  },
});

export default styles;
