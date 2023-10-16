import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bingeListItem: { flexDirection: 'column', flex: 1, gap: dimensions[2] },
  compliment: { marginTop: 8, paddingHorizontal: dimensions[5] },
  image: {
    // aspectRatio: 159 / 263,
    borderRadius: dimensions[3],
    height: 263,
  },
  wrapper: {
    gap: dimensions[3],
  },
});

export default styles;
