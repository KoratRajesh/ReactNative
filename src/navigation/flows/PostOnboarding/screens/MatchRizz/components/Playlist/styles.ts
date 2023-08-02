import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bingeListItem: { flexDirection: 'column', gap: dimensions[2] },
  compliment: { marginTop: 8, paddingRight: dimensions[5] },
  image: {
    borderRadius: dimensions[3],
    height: 247,
  },
  wrapper: {
    gap: dimensions[3],
    paddingLeft: dimensions[5],
  },
});

export default styles;
