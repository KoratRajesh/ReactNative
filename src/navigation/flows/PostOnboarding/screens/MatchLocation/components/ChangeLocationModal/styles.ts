import { borderRadii, colors, dimensions, stroke } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgGradient: StyleSheet.absoluteFillObject,
  divider: {
    backgroundColor: colors.monoVariants.chillGrey_2,
    height: stroke['md'],
    width: '100%',
  },
  emptyState: {
    height: '70%',
    justifyContent: 'center',
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    paddingHorizontal: dimensions[5],
  },
  homeIllustration: {
    alignSelf: 'center',
    height: 106,
    marginTop: 60,
    width: 120,
  },
  infoTextWrap: { alignItems: 'center', gap: dimensions[2] },
  infoWrap: {
    alignItems: 'center',
    gap: dimensions[5],
    height: '49%',
    justifyContent: 'center',
    paddingTop: dimensions[11],
  },
  matchLocation: {
    aspectRatio: 1,
    height: dimensions[14],
  },
  matchLocationImage: {
    aspectRatio: 0.72,
    height: 112,
  },
  matchLocationWrap: {
    alignSelf: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.full,
    padding: 16,
  },
  profileImage: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: 42,
    position: 'absolute',
    top: 8,
  },
  searchMenuList: {
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[1],
  },
  searchResults: {
    backgroundColor: colors.common.white,
    borderRadius: 12,
    elevation: 3,
    maxHeight: 248,
    paddingVertical: dimensions[1],
    shadowColor: colors.common.black,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    width: '100%',
  },
  tile: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingVertical: dimensions[3],
  },
  tileDisabled: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingVertical: dimensions[3],
  },
  tileLabel: { color: colors.typography.vampireBlack },
  tileLabelWrapper: { flex: 1 },
  topTag: {
    color: colors.greenShades.gShadesGreen_4,
    letterSpacing: 1,
  },
  travelPassContentWrap: {
    alignItems: 'flex-start',
    borderRadius: borderRadii.lg,
    gap: dimensions[6],
    overflow: 'hidden',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  travelPassHeader: {
    alignSelf: 'center',
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderRadius: borderRadii.full,
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  travelPassHeaderImage: {
    aspectRatio: 1,
    height: 120,
    opacity: 0.7,
    position: 'absolute',
    right: -24,
    top: -24,
    transform: [{ rotate: '-8deg' }],
  },
  travelPassHeaderWrap: {
    alignSelf: 'center',
    borderRadius: borderRadii.full,
    height: 24,
    overflow: 'hidden',
    padding: 1,
    position: 'absolute',
    top: -12,
  },
  travelPassImage: {
    height: 58,
    width: 86,
  },
  travelPassTextWrap: { gap: dimensions[2] },
  travelPassWrap: {
    backgroundColor: colors.primary.blueShadesBlue_11,
    height: '51%',
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[12],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
  },
});

export default styles;
