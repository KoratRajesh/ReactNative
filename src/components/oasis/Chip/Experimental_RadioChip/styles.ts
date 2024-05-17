import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  iconWrapper: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    borderColor: colors._newColors.primary.yaleBlue,
    borderRadius: borderRadii['full'],
    borderWidth: borderWidths['thicker'],
    justifyContent: 'center',
    width: dimensions[5],
  },
  // TODO: Remove this style after adding the typography style to DS
  label: { alignSelf: 'center', fontSize: 17, lineHeight: 24 },
  selectedIconWrapper: { backgroundColor: colors._newColors.primary.yaleBlue },
  selectedLabel: { color: colors._newColors.primary.yaleBlue },
  selectedWrapper: {
    backgroundColor: colors._newColors.background.tidalGreen,
    borderColor: colors._newColors.greenShades.greenDull1,
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderColor: colors._newColors.common.white,
    borderRadius: borderRadii['sm'],
    borderWidth: borderWidths['normal'],
    flex: 1,
    flexDirection: 'row',
    height: dimensions[16],
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[3],
  },
});

export default styles;
