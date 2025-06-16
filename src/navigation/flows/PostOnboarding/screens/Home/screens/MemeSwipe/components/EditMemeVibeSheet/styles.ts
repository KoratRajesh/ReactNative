import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    gap: dimensions[4],
  },
  image: {
    alignSelf: 'center',
    aspectRatio: 1.5,
    borderRadius: dimensions[3],
    width: '100%',
  },
  imageWrapper: {
    paddingHorizontal: dimensions[11],
  },
  sheetWrapper: {
    gap: dimensions[6],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[6],
  },
  textWrapper: {
    gap: dimensions[3],
  },
});

export default styles;
