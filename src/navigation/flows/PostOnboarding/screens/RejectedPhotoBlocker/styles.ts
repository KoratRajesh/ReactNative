import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1,
    borderRadius: dimensions[5],
    borderWidth: 1.5,
    width: dimensions[5],
  },
  buttonContainer: { flexDirection: 'column', gap: dimensions[3] },
  cardWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors._newColors.others.paleBlue,
    borderRadius: 12,
    gap: dimensions[3],
    justifyContent: 'center',
    padding: dimensions[5],
    // top: Dimensions.get('screen').height / 4,
    width: Dimensions.get('screen').width - 40,
  },
  countContainer: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  csButton: {
    aspectRatio: 1 / 1,

    elevation: 10,

    height: dimensions[13],
    position: 'absolute',
    right: dimensions[3],
  },
  incognitoText: { alignSelf: 'center', marginTop: dimensions[2] },
  warningIcon: {
    height: 32,
    left: Dimensions.get('screen').width / 2 + 20,
    position: 'absolute',
    top: 140,
    width: 32,
  },
});

export default styles;
