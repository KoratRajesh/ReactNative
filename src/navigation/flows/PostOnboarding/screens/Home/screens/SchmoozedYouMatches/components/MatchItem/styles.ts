import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const imageWidth = (Dimensions.get('screen').width - 56) / 2;
const aspectRatio = 159 / 233;
const styles = StyleSheet.create({
  detailWrapper: { flexDirection: 'column' },
  flashText: { color: colors.flashWhiteExtraLight },
  matchAction: {
    alignItems: 'center',
    backgroundColor: colors.transparent,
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
    borderRadius: dimensions[3],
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
  verifiedIcon: { aspectRatio: 1, marginLeft: 4, width: 12 },
  wrapper: {
    aspectRatio,
    backgroundColor: colors.transparent,
    borderRadius: dimensions[3],
    margin: dimensions[2],
    width: imageWidth,
  },
});

export default styles;
