import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomMenu: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[2],
    shadowColor: colors.typography.vampireBlack + convertBase100ToHex(6),
    shadowOffset: {
      height: -6,
      width: 2,
    },
    shadowOpacity: 1,
    shadowRadius: 10,
  },
  bottomMenuLeftPlaceholder: {
    aspectRatio: 1 / 1,
    width: dimensions[10],
  },
  cardWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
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
  chipTitle: {
    color: colors.typography.vampireBlack,
    flex: 1,
  },
  closeDropdown: {
    transform: [
      {
        rotate: '90deg',
      },
    ],
  },
  contentWrapper: { flex: 1 },
  dropdownButtonPadding: {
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
  header: {
    gap: dimensions[2],
    marginTop: dimensions[2],
    paddingBottom: dimensions[6],
  },
  headerDescription: { color: colors.typography.typoSecondary },
  headerWrapper: {
    gap: dimensions[5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  listLineGap: {
    gap: dimensions[4],
    paddingBottom: dimensions[6],
    paddingHorizontal: dimensions[6],
  },
  openDropdown: {
    transform: [
      {
        rotate: '-90deg',
      },
    ],
  },
  rightTooltipIcon: {
    right: dimensions[18],
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[4],
  },
  saveButton: {
    paddingTop: 4,
  },
  selectedWrapper: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.divider.dividerBlueDiv,
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
