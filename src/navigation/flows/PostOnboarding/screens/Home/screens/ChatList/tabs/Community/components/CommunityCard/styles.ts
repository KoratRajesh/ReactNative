import { borderRadii, colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1,
    borderColor: colors.common.white,
    borderRadius: borderRadii.full,
    borderWidth: 2,
    height: dimensions[8],
  },
  avatarRow: {
    flexDirection: 'row',
  },
  bottomTextWrapper: {
    gap: dimensions[1],
  },
  bottomWrapper: {
    gap: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[4],
  },
  mainImage: {
    aspectRatio: 335 / 193,
    width: '100%',
  },
  memberStats: {
    alignItems: 'center',
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: dimensions[1],
    paddingHorizontal: dimensions[1.5],
    paddingVertical: dimensions[1],
  },
  memberText: { color: colors.semantics.aquaGreen },
  newTab: {
    backgroundColor: colors.common.black,
    borderRadius: dimensions[1],
    padding: dimensions[1],
  },
  newTabWrapper: {
    left: dimensions[3],
    position: 'absolute',
    top: dimensions[3],
  },
  newText: {
    color: colors.background.tidalGreen,
  },
  onyxText: {
    color: colors.typography.onyx,
  },
  statsWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'space-between',
  },
  wrapper: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[4],
    maxHeight: 500,
    overflow: 'hidden',
  },
});

export default styles;
