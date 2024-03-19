import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const screenWidth = Dimensions.get('window').width;

const styles = StyleSheet.create({
  buttonView: {
    gap: 12,
  },
  centeredText: { color: colors.onyxBlue, textAlign: 'center' },
  imageView: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.white,
    borderRadius: 8,
    justifyContent: 'center',
    width: dimensions[8],
  },
  logo: { alignSelf: 'center', height: 94, width: 84 },
  maskImage: { alignSelf: 'center', height: 20, width: 20 },
  metaText: { color: colors.onyx, flex: 1 },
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
