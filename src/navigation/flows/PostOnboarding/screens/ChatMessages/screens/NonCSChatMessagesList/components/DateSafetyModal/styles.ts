import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.8,
  },
  badge: { height: 44, width: 40 },
  blurImage: { flex: 1 },
  bulletWrapper: { alignSelf: 'center', flexDirection: 'row', gap: 8 },
  flatlistContainer: { gap: 12, paddingVertical: 16 },
  grayText: { color: colors.typography.tDisabled },
  image: {
    aspectRatio: 1.55,
    borderRadius: 12,
    width: '100%',
  },
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: 16,
    overflow: 'hidden',
    paddingBottom: 20,
  },
  itemDataWrapper: {
    gap: 12,
    paddingHorizontal: 12,
    paddingTop: 12,
    position: 'absolute',
  },
  itemWrapper: {
    alignSelf: 'center',
    aspectRatio: 0.85,
    borderRadius: 16,
    overflow: 'hidden',
    width: 273,
  },
  safelyTitle: { color: colors.primary.yaleBlue },
  scrollView: { gap: 12, paddingHorizontal: 16 },
  textWrapper: { gap: 8 },
  topWrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
  },
  whiteText: { color: colors.common.white },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
