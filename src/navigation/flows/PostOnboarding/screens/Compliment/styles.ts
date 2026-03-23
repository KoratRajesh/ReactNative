import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  chipWrapper: {
    flexDirection: 'row',
    paddingLeft: 20,
    paddingRight: 20,
  },
  inputContainer: {
    paddingTop: 8,
  },
  tileWrapper: {
    marginBottom: dimensions[2],
  },
  wrapper: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
});

export default styles;
