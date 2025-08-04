import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bulb: { aspectRatio: 1, height: 20 },
  buttonWrapper: {
    alignSelf: 'center',
  },
  image: { aspectRatio: 1, height: 40 },
  innerTrickWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  tipsWrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    paddingVertical: dimensions[3],
  },
  topWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: dimensions[3],
  },
  wrapper: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[5],
    gap: dimensions[3],
    overflow: 'hidden',
    paddingBottom: dimensions[3],
  },
});

export default styles;
