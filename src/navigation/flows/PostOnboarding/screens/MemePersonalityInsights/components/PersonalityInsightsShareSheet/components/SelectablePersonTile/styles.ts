import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  description: { color: colors.typography.tDisabled },
  hDetailsWrapper: {
    gap: dimensions[1],
    justifyContent: 'center',
  },
  hSelectedButton: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    backgroundColor: colors.primary.yaleBlue,
    borderColor: colors.common.white,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thick,
    height: dimensions[4],
    justifyContent: 'center',
    position: 'absolute',
    right: -dimensions[1],
    top: -dimensions[1],
  },
  hUnselectedButton: {
    aspectRatio: 1 / 1,
    backgroundColor: colors.monoVariants.chillGrey_3,
    borderColor: colors.common.white,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thick,
    height: dimensions[4],
    position: 'absolute',
    right: -dimensions[1],
    top: -dimensions[1],
  },
  hWrapper: {
    alignItems: 'center',
    gap: dimensions[2],
    width: dimensions[14],
  },
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii['full'],
    flex: 1,
  },
  imageWrapper: {
    aspectRatio: 1 / 1,
    marginTop: dimensions[1],
    width: dimensions[10],
  },
  name: { color: colors.typography.onyx },
  selectedDescription: { color: colors.primary.yaleBlue },
  vDetailsWrapper: {
    flex: 1,
    gap: dimensions[1],
    justifyContent: 'center',
  },
  vSelectedButton: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: borderRadii['full'],
    borderWidth: 0,
    height: dimensions[5],
    justifyContent: 'center',
  },
  vUnselectedButton: {
    aspectRatio: 1 / 1,
    borderColor: colors.typography.tDisabled,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths['thick'],
    height: dimensions[5],
  },
  vWrapper: {
    alignItems: 'center',
    backgroundColor: colors.red,
    flexDirection: 'row',
    gap: dimensions[3],
  },
});

export default styles;
