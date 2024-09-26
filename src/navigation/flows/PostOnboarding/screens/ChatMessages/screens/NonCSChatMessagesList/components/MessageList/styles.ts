import { StyleSheet } from 'react-native';
import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  list: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    paddingBottom: 0,
    paddingTop: dimensions[3],
  },
  spinnerWrapper: { marginVertical: dimensions[1] },
});

export default styles;
