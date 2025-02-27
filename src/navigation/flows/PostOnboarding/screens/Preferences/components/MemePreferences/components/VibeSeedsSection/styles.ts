import { StyleSheet } from 'react-native';

import { dimensions, colors, borderWidths, borderRadii } from '@foundation';

const styles = StyleSheet.create({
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
  listLineGap: {
    gap: dimensions[4],
    marginTop: dimensions[6],
    paddingHorizontal: dimensions[5],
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
    paddingBottom: dimensions[1],
  },
  selectedWrapper: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.divider.dividerBlueDiv,
  },
  text: {
    color: colors.typography.onyx,
  },
  titleWrapper: {
    gap: dimensions[1],
    paddingHorizontal: dimensions[5],
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
