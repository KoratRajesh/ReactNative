import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  addedWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    height: dimensions[11],
  },
  buttonText: {
    color: colors.primary.blueShadesBlue_6,
  },
  buttonWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    height: dimensions[11],
  },
  infoWrap: {
    transform: [{ rotate: '180deg' }],
  },
  lottie: {
    aspectRatio: 1,
    height: dimensions[8],
  },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'space-between',
    width: '100%',
  },
});

export default styles;
