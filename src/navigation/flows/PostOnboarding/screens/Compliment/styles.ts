import { dimensions } from '@foundation';
import { Platform, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  chipWrapper: {
    flexDirection: 'row',
    paddingLeft: 20,
    paddingRight: 20,
  },
  inputContainer: {
    paddingBottom: Platform.OS === 'ios' ? 34 : 0,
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
