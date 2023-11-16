import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const screenWidth = Dimensions.get('window').width;

const styles = StyleSheet.create({
  imageView: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.white,
    borderRadius: 8,
    justifyContent: 'center',
    width: dimensions[8],
  },
  metaTextView: {},
  metaView: {
    alignItems: 'center',
    backgroundColor: colors.blueL5,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[3],
    padding: dimensions[3],
  },
  textView: {
    gap: dimensions[3],
  },
  wrapper: {
    backgroundColor: colors.paleBlue,
    borderRadius: dimensions[5],
    gap: dimensions[6],
    padding: dimensions[5],
    width: screenWidth - 40,
  },
});

export default styles;
