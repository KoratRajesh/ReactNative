import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  compliment: { marginTop: 8, paddingHorizontal: dimensions[5] },
  image: {
    flex: 1,
  },
  item: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: 20,
    overflow: 'hidden',
  },
});

export default styles;
