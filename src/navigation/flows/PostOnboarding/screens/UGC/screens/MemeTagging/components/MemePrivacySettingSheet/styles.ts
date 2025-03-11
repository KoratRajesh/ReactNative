import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomSheetPrivacyLogo: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: dimensions[17.5],
  },
  bottomSheetTextWrapper: {
    gap: dimensions[3],
  },
  bottomSheetTileIcon: { aspectRatio: 1, height: 20 },
  bottomSheetTipWrapper: {
    alignItems: 'center',
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderColor: colors.greenShades.greenDull2,
    borderRadius: 8,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 8,
    padding: 12,
  },
  bottomSheetWrapper: {
    gap: dimensions[6],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[2],
  },
  contentWrapper: {
    flex: 1,
    gap: dimensions[1],
    marginRight: dimensions[4],
  },
  description: { color: colors.typography.onyx },
  iconWrapper: { alignSelf: 'flex-start', marginRight: dimensions[2] },
  subTitleText: { color: colors.typography.onyx, textAlign: 'center' },
  switchWrapper: {
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: borderRadii.lg,
    borderWidth: 1.2,
    flex: 1,
    gap: 20,
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
  title: {
    color: colors.typography.vampireBlack,
  },
  titleText: { color: colors.typography.vampireBlack, textAlign: 'center' },
  tooltipText: { color: colors.greenShades.gShadesGreen_3, flex: 1 },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
  },
});

export default styles;
