import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: dimensions[2],
    height: dimensions[30],
  },
  optionWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    paddingVertical: dimensions[5],
  },
  wrapper: {
    gap: dimensions[4],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
