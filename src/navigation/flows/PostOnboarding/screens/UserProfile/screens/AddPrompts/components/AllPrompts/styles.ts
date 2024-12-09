import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  GTMaruFont,
  stroke,
} from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  arrow: {
    transform: [{ rotate: '90deg' }],
  },
  chip: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii['full'],
    borderWidth: borderWidths['normal'],
    paddingHorizontal: 8,
    paddingVertical: 7,
  },
  chipText: {
    color: colors.typography.onyx,
  },
  divider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: stroke['md'],
  },
  footer: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  gradient: {
    alignItems: 'center',
    backgroundColor: colors.background.white,
    elevation: 10,
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 16,
    paddingLeft: 20,
    top: 0,
    width: '100%',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    paddingRight: 8,
  },
  listItem: {
    paddingVertical: 20,
  },
  page: {
    flex: 1,
    padding: 20,
  },
  pagerView: {
    flex: 1,
  },
  pagerheader: {
    gap: 12,
    paddingHorizontal: 20,
  },
  remainingCharacters: { color: colors.typography.tDisabled },
  selectedChip: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.greenShades.greenDull1,
    borderRadius: borderRadii['full'],
    borderWidth: borderWidths['normal'],
    paddingHorizontal: 8,
    paddingVertical: 7,
  },
  selectedChipText: {
    color: colors.typography.vampireBlack,
  },
  suggestionText: {
    color: colors.typography.onyx,
    fontFamily: GTMaruFont.Italic,
    fontSize: 10,
    fontWeight: '400',
    paddingTop: 8,
  },
  wrapper: {
    flex: 1,
    gap: 20,
    paddingTop: dimensions[30],
  },
});

export default styles;
