import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  addPersonality: {
    bottom: dimensions[3],
    color: colors.common.white,
    left: dimensions[3],
    position: 'absolute',
    right: 12,
    textAlign: 'center',
  },
  bodyView: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: borderRadii.md,
    borderWidth: borderWidths.normal,
    gap: dimensions[5],
    padding: dimensions[4],
  },
  buttonWrap: {
    gap: dimensions[4],
  },
  contentContainerStyle: {
    paddingHorizontal: dimensions[11],
  },
  contentWrapper: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.md,
    flex: 1,
    gap: dimensions[3],
    paddingBottom: dimensions[5],
    paddingTop: dimensions[4],
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[5],
  },
  headerButton: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.xs,
    borderWidth: borderWidths.thin,
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[1],
    justifyContent: 'center',
    padding: dimensions[2],
  },
  headerWrapper: {
    gap: dimensions[2],
  },
  headingText: { color: colors.typography.vampireBlack },
  image: {
    borderRadius: borderRadii['sm'],
    flex: 1,
    overflow: 'hidden',
  },
  infoWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'space-between',
  },
  piLottie: {
    alignSelf: 'center',
    height: 110,
    position: 'absolute',
    top: 26,
    width: 140,
  },
  plusIcon: { alignSelf: 'center', bottom: 56, position: 'absolute' },
  rowWrapper: { flexDirection: 'row', justifyContent: 'space-between' },
  sheetWrapper: {
    flexDirection: 'column',
    gap: dimensions[5],
    paddingBottom: dimensions[2],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[6],
  },
  subtitleText: { color: colors.typography.onyx },
  textWrapper: { flexDirection: 'column', gap: 6 },
  tile: {
    aspectRatio: 0.88,
    borderRadius: borderRadii.lg,
    marginRight: dimensions[3],
    overflow: 'hidden',
  },
  tileWrapper: {
    flex: 1,
    paddingLeft: dimensions[1],
    paddingTop: dimensions[2],
  },
  title: { color: colors.primary.yaleBlue },
  wrapper: {
    gap: dimensions[5],
  },
});

export default styles;
