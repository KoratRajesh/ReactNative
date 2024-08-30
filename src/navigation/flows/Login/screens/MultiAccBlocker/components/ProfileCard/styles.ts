import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: dimensions[11],
  },
  chip: {
    borderRadius: dimensions[3],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1.5],
  },
  chipSelected: { backgroundColor: colors.greenShades.matchRecCard },
  chipUnselected: { backgroundColor: colors.primary.blueShadesBlue_10 },
  chipWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[2],
    marginTop: dimensions[2],
  },
  loginWrapper: { alignItems: 'center', marginLeft: 'auto' },
  picRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  selectedButton: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: borderRadii['full'],
    borderWidth: 0,
    height: dimensions[4],
    justifyContent: 'center',
  },
  text: { textAlign: 'center' },
  textWrapper: {
    gap: dimensions[0.5],
  },
  topInfo: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  unselectedButton: {
    aspectRatio: 1 / 1,
    borderColor: colors.typography.tDisabled,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths['thick'],
    height: dimensions[4],
  },
  wrapper: {
    borderRadius: dimensions[3],
    gap: dimensions[2],
    padding: dimensions[3],
  },
  wrapperSelected: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.divider.dividerBlueDiv,
    borderWidth: 1.2,
  },
  wrapperUnselected: {
    backgroundColor: colors.background.white,
  },
});

export default styles;
