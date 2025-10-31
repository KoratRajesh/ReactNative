import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  boostIcon: { aspectRatio: 1, height: dimensions[7] },
  boostShortcut: {
    alignSelf: 'flex-start',
    backgroundColor: colors.greenShades.gShadesGreen_10,
    color: colors.typography.onyx,
  },
  borderGradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: borderRadii.full,
  },
  comboOfferWrap: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: dimensions[2],
    paddingHorizontal: 8,
    paddingVertical: dimensions[1.5],
  },
  imageWrap: { flexDirection: 'row', gap: 2 },
  infoWrap: {
    flex: 1,
    gap: dimensions[1],
    paddingRight: dimensions[6],
  },
  plusIcon: { bottom: 8, left: 22, position: 'absolute', zIndex: 2 },
  shortcutIcon: { aspectRatio: 1, height: dimensions[7] },
  wrapper: {
    marginHorizontal: dimensions[5],
    padding: 1.2,
  },
});

export default styles;
