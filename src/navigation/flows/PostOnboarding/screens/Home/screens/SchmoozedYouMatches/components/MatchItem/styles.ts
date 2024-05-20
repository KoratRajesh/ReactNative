import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const imageWidth = (Dimensions.get('screen').width - 56) / 2;
const aspectRatio = 159 / 233;
const styles = StyleSheet.create({
  bottomRadius: {
    borderBottomLeftRadius: dimensions[3],
    borderBottomRightRadius: dimensions[3],
    overflow: 'hidden',
  },
  detailWrapper: { flexDirection: 'column' },
  flashText: { color: colors._newColors.monoVariants.chillGrey_3 },
  matchAction: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.transparent,
    borderTopLeftRadius: dimensions[3],
    borderTopRightRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[1],
    paddingLeft: dimensions[2],
    paddingRight: dimensions[4],
    paddingVertical: dimensions[2],
  },
  matchActionImage: { aspectRatio: 1, height: 16 },
  matchActionWrapper: {
    width: imageWidth,
  },
  media: {
    flex: 1,
    width: '100%',
  },
  metaData: {
    borderBottomLeftRadius: dimensions[3],
    borderBottomRightRadius: dimensions[3],
    paddingLeft: dimensions[2],
    paddingVertical: dimensions[2],
  },
  metaDataWrapper: {
    borderRadius: dimensions[3],
    bottom: 0,
    position: 'absolute',
    width: imageWidth,
  },
  nameWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    paddingRight: 8,
  },
  text: { color: colors._newColors.common.white },
  topRadius: {
    borderTopLeftRadius: dimensions[3],
    borderTopRightRadius: dimensions[3],
    overflow: 'hidden',
  },
  verifiedIcon: { aspectRatio: 1, marginLeft: 4, width: 12 },
  wrapper: {
    aspectRatio,
    backgroundColor: colors._newColors.common.transparent,
    borderRadius: dimensions[3],
    margin: dimensions[2],
    width: imageWidth,
  },
});

export default styles;
