import { StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const Tag_Heigt = dimensions[15];

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.75,
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  infoView: {
    bottom: 0,
    gap: dimensions[2],
    left: 0,
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[6],
    position: 'absolute',
    right: 0,
  },
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    overflow: 'hidden',
    padding: dimensions[4],
  },
  leftInfo: {
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderColor: colors.greenShades.greenDull2,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thin,
    paddingHorizontal: dimensions[2],
    paddingVertical: 1,
  },
  profileImage: { aspectRatio: 3 / 4, width: '100%' },
  twoXTag: {
    alignSelf: 'center',
    aspectRatio: 1.6,
    height: Tag_Heigt,
  },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[6],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
