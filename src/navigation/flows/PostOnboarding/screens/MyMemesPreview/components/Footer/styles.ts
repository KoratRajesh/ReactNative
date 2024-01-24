import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  dividerWrapper: {
    paddingHorizontal: dimensions[5],
  },
  wrapper: {
    alignSelf: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    paddingBottom: dimensions[9],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[4],
  },
});

export default styles;
