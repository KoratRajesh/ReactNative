import { Dimensions, StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
const screenWidth = Dimensions.get('window').width;

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1,
    borderColor: colors.paleBlue,
    borderRadius: dimensions[5],
    borderWidth: 1.5,
    width: dimensions[6],
  },
  countContainer: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  footerView: {
    gap: dimensions[3],
  },
  image: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    width: dimensions[40],
  },
  textView: {
    gap: dimensions[3],
  },
  warningImage: {
    aspectRatio: 1,
    left: Dimensions.get('screen').width / 2 + 20,
    position: 'absolute',
    top: 140,
    width: dimensions[8],
  },
  wrapper: {
    backgroundColor: colors.paleBlue,
    borderRadius: dimensions[5],
    gap: dimensions[7],
    padding: dimensions[5],
    width: screenWidth - 40,
  },
});

export default styles;
