import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  titleView: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: dimensions[3],
  },
  titleWrapper: {
    alignItems: 'center',
    flex: 1,
  },
});

export default styles;
