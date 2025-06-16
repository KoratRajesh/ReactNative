import { colors, dimensions, newColors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomInfoWrap: { gap: dimensions[3] },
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
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[2],
  },
  headerSubtitle: {
    color: newColors.typography.typographyOnyxBlue,
    textAlign: 'center',
  },
  headerTitle: { color: colors.typography.vampireBlack, textAlign: 'center' },
  howWorksText: { color: colors.primary.yaleBlue },
  howWorksWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
    padding: dimensions[1],
  },
  switchWrapper: {
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: dimensions[5],
    borderWidth: 1.2,
    flex: 1,
    gap: 20,
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
  tooltipText: { color: colors.greenShades.gShadesGreen_3, flex: 1 },
});

export default styles;
