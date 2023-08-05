import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  compliment: { marginTop: 8, paddingHorizontal: 20 },
  image: {
    borderRadius: dimensions[3],
    height: 247,
  },
  scrollWrapper: {
    flexDirection: 'row',
    gap: dimensions[4.5],
    paddingRight: dimensions[12],
  },
  wrapper: {
    gap: dimensions[3],
  },
});

export default styles;
