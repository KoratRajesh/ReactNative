import { colors, dimensions } from '@foundation';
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
    aspectRatio: 1.55,
    borderRadius: 12,
    width: '100%',
  },
  innerWrapper: {
    backgroundColor: colors.common.white,
    paddingBottom: dimensions[2],
  },
  itemDataWrapper: {
    gap: 12,
    paddingHorizontal: 12,
    paddingTop: 12,
    position: 'absolute',
  },
  itemWrapper: {
    aspectRatio: 0.85,
    borderRadius: dimensions[4],
    width: 273,
  },
  safelyTitle: { color: colors.primary.yaleBlue },
  scrollView: { gap: 12, paddingHorizontal: 16 },
  textWrapper: { gap: 8 },
  topWrapper: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
  },
  whiteText: { color: colors.common.white },
  wrapper: { gap: dimensions[4], paddingBottom: dimensions[6] },
});

export default styles;
