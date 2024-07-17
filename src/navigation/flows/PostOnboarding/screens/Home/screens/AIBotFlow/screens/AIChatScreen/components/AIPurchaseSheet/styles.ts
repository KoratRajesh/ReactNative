import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  chip: {
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: borderRadii['full'],
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  giftIcon: {
    aspectRatio: 1,
    width: dimensions[20],
  },
  img: { aspectRatio: 1, height: 48 },
  imgWrapper: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii['full'],
    padding: 12,
  },
  plan: { alignItems: 'center', gap: dimensions[2] },
  planWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  pricetext: { color: colors.common.white },
  text: { flex: 1, textAlign: 'center' },
  textWrapper: {
    alignItems: 'center',
    gap: dimensions[2],
  },
  wrapper: {
    gap: dimensions[8],
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[2],
  },
});

export default styles;
