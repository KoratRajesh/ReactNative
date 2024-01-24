import { borderRadii, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  compliment: { marginTop: 8, paddingHorizontal: dimensions[5] },
  image: {
    borderRadius: borderRadii['lg'],
    flex: 1,
    overflow: 'hidden',
  },
  item: {
    alignSelf: 'center',
    aspectRatio: 1,
  },
});

export default styles;
