import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  badge: { height: 44, width: 40 },
  blurImage: {
    borderRadius: 16,
    flex: 1,
  },
  bulletWrapper: { alignSelf: 'center', flexDirection: 'row', gap: 8 },
  flatlistContainer: { gap: 12, paddingVertical: 16 },
  grayText: { color: colors.typography.onyx },
  image: {
    aspectRatio: 1.186,
    borderRadius: borderRadii.sm,
    width: '100%',
  },
  innerWrapper: {
    backgroundColor: colors.common.white,
    paddingBottom: dimensions[2],
  },
  itemDataWrapper: {
    gap: dimensions[3],
    padding: dimensions[2],
    position: 'absolute',
  },
  itemWrapper: {
    aspectRatio: 0.92,
    backgroundColor: colors.divider.dividerWhiteDiv,
    borderRadius: borderRadii.md,
    width: 220,
  },
  safelyTitle: { color: colors.typography.vampireBlack },
  scrollView: { gap: 12, paddingHorizontal: 16 },
  titleText: { color: colors.typography.onyx },
  topWrapper: {
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    gap: dimensions[1],
    padding: 16,
  },
  wrapper: { gap: dimensions[5], paddingBottom: dimensions[6] },
});

export default styles;
