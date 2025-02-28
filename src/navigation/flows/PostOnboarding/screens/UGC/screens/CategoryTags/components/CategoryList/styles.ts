import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  cardWrapper: {
    alignItems: 'center',
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderColor: colors.common.white,
    borderRadius: borderRadii['xs'],
    borderWidth: borderWidths['normal'],
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[2],
    height: dimensions[13],
    paddingLeft: dimensions[2],
    paddingRight: dimensions[2],
  },
  categoryList: { paddingBottom: dimensions[6] },
  categoryName: {
    color: colors.typography.vampireBlack,
  },
  chipTitle: {
    color: colors.typography.onyx,
    flex: 1,
  },
  closeDropdown: {
    transform: [
      {
        rotate: '90deg',
      },
    ],
  },
  dropdownButtonPadding: {
    color: colors.typography.vampireBlack,
    paddingRight: dimensions[8],
  },
  dropdownIcon: {
    alignItems: 'center',
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    height: dimensions[4],
    justifyContent: 'center',
    width: dimensions[4],
  },
  dropdownIconView: {
    height: '100%',
    justifyContent: 'center',
    paddingLeft: dimensions[1],
    paddingRight: dimensions[2],
    position: 'absolute',
    right: 0,
    width: dimensions[7],
  },
  emptyBox: { flex: 1, paddingHorizontal: dimensions[2] },
  emptyWrapper: {
    flex: 1,
    paddingHorizontal: dimensions[2],
  },
  gif: {
    height: dimensions[5],
    width: dimensions[5],
  },
  listLineGap: {
    gap: dimensions[4],
    paddingBottom: dimensions[6],
  },
  openDropdown: {
    transform: [
      {
        rotate: '-90deg',
      },
    ],
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[4],
  },
  selectedChipTitle: {
    color: colors.typography.vampireBlack,
  },
  selectedWrapper: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.divider.dividerBlueDiv,
  },
});

export default styles;
