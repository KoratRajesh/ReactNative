import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomWrapper: {
    backgroundColor: colors.common.white,
    gap: dimensions[3],
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
  header: {
    paddingBottom: dimensions[3],
  },
  list: {
    gap: dimensions[5],
    paddingBottom: dimensions[5],
  },
  text: { textAlign: 'center' },
  textWrapper: {
    gap: dimensions[3],
  },
  upperWrapper: {
    flex: 1,
    gap: dimensions[6],
  },
  wrapper: {
    flex: 1,
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
