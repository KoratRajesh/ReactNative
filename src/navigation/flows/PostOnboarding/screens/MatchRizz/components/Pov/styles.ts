import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  compliment: { marginTop: 8, paddingRight: dimensions[5] },
  image: {
    aspectRatio: 1,
    borderRadius: dimensions[3],
    width: 247,
  },
  scrollWrapper: {
    flexDirection: 'row',
    gap: dimensions[4.5],
    paddingRight: dimensions[12],
  },
  wrapper: {
    gap: dimensions[3],
    paddingLeft: dimensions[5],
  },
});

export default styles;
