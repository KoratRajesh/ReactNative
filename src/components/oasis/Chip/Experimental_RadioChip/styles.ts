import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const BLUE_SHADE = '#136AA5';
const SELECTED_BORDER_COLOR = '#82A90C';
const SELECTED_LABEL_TEXT = '#0F5E92';

const styles = StyleSheet.create({
  iconWrapper: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    borderColor: BLUE_SHADE,
    borderRadius: borderRadii['full'],
    borderWidth: borderWidths['thicker'],
    justifyContent: 'center',
    width: dimensions[5],
  },
  // TODO: Remove this style after adding the typography style to DS
  label: { fontSize: 17 },
  selectedIconWrapper: { backgroundColor: BLUE_SHADE },
  selectedLabel: { color: SELECTED_LABEL_TEXT },
  selectedWrapper: {
    backgroundColor: colors.tidalGreen,
    borderColor: SELECTED_BORDER_COLOR,
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.white,
    borderRadius: borderRadii['sm'],
    borderWidth: borderWidths['normal'],
    flex: 1,
    flexDirection: 'row',
    height: dimensions[15],
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[3],
  },
});

export default styles;
