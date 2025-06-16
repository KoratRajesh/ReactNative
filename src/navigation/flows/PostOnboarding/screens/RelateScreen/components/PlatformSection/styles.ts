import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bookmarkWrapper: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,
    justifyContent: 'center',
    width: dimensions[10],
  },
  wrapper: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: dimensions[2],
    flexDirection: 'row',
    paddingVertical: dimensions[3],
  },
});

export default styles;
