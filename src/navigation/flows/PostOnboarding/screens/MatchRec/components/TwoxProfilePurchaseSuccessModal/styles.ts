import { StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const Tag_Height = dimensions[15];

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.75,
  },
  infoView: {
    gap: dimensions[2],
  },
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[6],
    overflow: 'hidden',
    paddingBottom: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[5],
  },
  leftInfo: {
    alignSelf: 'center',
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderColor: colors.greenShades.greenDull2,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thin,
    paddingHorizontal: dimensions[2],
    paddingVertical: 1,
  },
  twoXTag: {
    alignSelf: 'center',
    aspectRatio: 1.6,
    height: Tag_Height,
  },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
