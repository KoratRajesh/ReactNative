import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  detailWrapper: { flexDirection: 'column', gap: 2 },
  flashText: { color: colors.monoVariants.chillGrey_5 },
  matchAction: {
    alignItems: 'center',
    backgroundColor: colors.common.transparent,
    borderTopLeftRadius: dimensions[3],
    borderTopRightRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[2],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[2],
  },
  matchActionImage: { aspectRatio: 1, height: dimensions[5] },
  metaData: {
    paddingBottom: dimensions[2],
    paddingLeft: dimensions[2],
    paddingTop: dimensions[5],
  },
  nameWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    paddingRight: dimensions[2],
  },
  text: { color: colors.common.white },

  verifiedIcon: { aspectRatio: 1, marginLeft: 4, width: 12 },
});

export default styles;
