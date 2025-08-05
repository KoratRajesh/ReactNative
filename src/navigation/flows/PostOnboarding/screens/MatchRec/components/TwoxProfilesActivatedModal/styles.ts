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
    padding: dimensions[8],
    paddingBottom: dimensions[6],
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
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
