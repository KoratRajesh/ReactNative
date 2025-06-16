import { borderRadii, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  btnWrapper: {
    alignSelf: 'center',
  },
  complimentIcon: {
    height: dimensions[6],
    width: dimensions[5],
  },
  image: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii['full'],
    height: dimensions[30],
  },
  text: {
    textAlign: 'center',
  },
  wrapper: {
    gap: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
});

export default styles;
