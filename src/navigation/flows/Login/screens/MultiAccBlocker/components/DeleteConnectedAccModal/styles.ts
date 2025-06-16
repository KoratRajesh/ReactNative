import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  accountDetailsWrapper: {
    alignItems: 'center',
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[3],
    padding: dimensions[3],
  },
  centerText: { textAlign: 'center' },
  image: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii['full'],
    height: dimensions[15],
  },
  topTextWrapper: { gap: dimensions[1] },
  wrapper: {
    gap: dimensions[4],
    paddingBottom: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[5],
  },
});

export default styles;
