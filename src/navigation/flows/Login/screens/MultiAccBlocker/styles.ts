import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomWrapper: {
    backgroundColor: colors.common.white,
    bottom: 0,
    gap: dimensions[5],
    left: 0,
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
    position: 'absolute',
    right: 0,
  },
  header: {
    paddingBottom: dimensions[3],
  },
  list: {
    gap: 20,
  },
  text: { textAlign: 'center' },
  textWrapper: {
    gap: dimensions[3],
  },
  upperWrapper: {
    gap: 24,
  },
  wrapper: {
    flex: 1,
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
