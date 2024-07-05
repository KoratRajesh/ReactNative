import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomWrapper: {
    gap: dimensions[5],
    paddingHorizontal: dimensions[5],
  },
  contentWrapper: {
    gap: dimensions[15],
  },
  header: {
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  innerWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  list: {
    gap: 20,
    paddingLeft: 20,
    paddingRight: 20,
  },
  text: { textAlign: 'center' },
  textWrapper: {
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  upperWrapper: {
    alignItems: 'center',
    gap: 24,
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
