import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  chipWrapper: {
    gap: dimensions[2],
    paddingRight: dimensions[5],
  },
  listWrap: {
    flex: 1,
    paddingLeft: dimensions[1.5],
  },
});

export default styles;
