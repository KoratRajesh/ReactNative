import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomSheetPrivacyLogo: { alignSelf: 'center', aspectRatio: 1, height: 92 },
  bottomSheetTextWrapper: {
    gap: dimensions[3],
  },
  bottomSheetTileIcon: { aspectRatio: 1, height: 20 },
  bottomSheetTipWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.greenShades.gShadesGreen_8,
    borderColor: colors._newColors.greenShades.greenDull2,
    borderRadius: 8,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 8,
    padding: 12,
  },
  bottomSheetWrapper: {
    gap: dimensions[7],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[2],
  },
  switchWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderColor: colors._newColors.divider.dividerWhiteDiv,
    borderRadius: dimensions[5],
    borderWidth: 1.2,
    flex: 1,
    gap: 20,
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
  tooltipText: { color: colors._newColors.greenShades.gShadesGreen_3, flex: 1 },
});

export default styles;
