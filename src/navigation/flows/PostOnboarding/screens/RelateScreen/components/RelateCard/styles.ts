import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: {
    aspectRatio: 1.15,
    borderTopLeftRadius: dimensions[5],
    borderTopRightRadius: dimensions[5],
    width: '100%',
  },
  innerWrapper: {
    gap: dimensions[5],
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[6],
  },
  wrapper: {
    alignSelf: 'center',
    backgroundColor: colors.paleBlue,
    borderRadius: dimensions[5],
    width: '100%',
  },
});

export default styles;
