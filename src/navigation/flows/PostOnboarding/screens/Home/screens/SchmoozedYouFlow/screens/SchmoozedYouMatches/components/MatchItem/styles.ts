import { borderRadii, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const imageWidth = (Dimensions.get('screen').width - 56) / 2;
const aspectRatio = 159 / 233;
const styles = StyleSheet.create({
  bottomRadius: {
    borderBottomLeftRadius: dimensions[3],
    borderBottomRightRadius: dimensions[3],
    overflow: 'hidden',
  },
  complimentHeight: { height: dimensions[16.5] },
  detailWrapper: { flexDirection: 'column' },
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
  matchActionWrapper: {
    width: imageWidth,
  },
  media: {
    flex: 1,
    width: '100%',
  },
  metaData: {
    paddingBottom: dimensions[2],
    paddingLeft: dimensions[2],
    paddingTop: dimensions[5],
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
    paddingRight: dimensions[2],
  },
  recentMatchIndicator: {
    backgroundColor: colors.common.white,
    borderColor: colors.primary.blueShadesBlue_4,
    borderRadius: borderRadii.full,
    borderWidth: 0.8,
    paddingHorizontal: 3,
    position: 'absolute',
    right: 4,
    top: 4,
  },
  recentText: { color: colors.primary.blueShadesBlue_4 },
  superlikePadding: { paddingVertical: dimensions[3] },
  text: { color: colors.common.white },
  thunder: {
    height: dimensions[7],
    opacity: 0.6,
    position: 'absolute',
    right: 4,
    width: dimensions[5],
  },
  topRadius: {
    borderTopLeftRadius: dimensions[3],
    borderTopRightRadius: dimensions[3],
    overflow: 'hidden',
  },
  verifiedIcon: { aspectRatio: 1, marginLeft: 4, width: 12 },
  wrapper: {
    aspectRatio,
    backgroundColor: colors.common.transparent,
    borderRadius: dimensions[3],
    margin: dimensions[2],
    width: imageWidth,
  },
});

export default styles;
