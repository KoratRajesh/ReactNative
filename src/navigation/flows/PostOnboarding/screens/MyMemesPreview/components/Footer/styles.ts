import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  complimentWrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
  dividerWrapper: {
    paddingHorizontal: dimensions[5],
  },
  wrapper: {
    alignSelf: 'center',
    paddingBottom: dimensions[9],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[4],
  },
});

export default styles;
