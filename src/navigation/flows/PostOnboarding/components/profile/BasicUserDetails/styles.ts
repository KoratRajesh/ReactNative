import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const bg_color = 'rgba(91, 91, 91, 0.35)';

const styles = StyleSheet.create({
  activeIndicatorDot: {
    aspectRatio: 1,
    backgroundColor: colors.semantics.aquaGreen,
    borderRadius: borderRadii.full,
    height: 8,
  },
  activeStatus: {
    alignItems: 'center',
    backgroundColor: bg_color,
    borderRadius: borderRadii['full'],
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1.5],
  },
  buttonWrapper: {
    alignItems: 'center',
    backgroundColor: bg_color,
    borderRadius: borderRadii['full'],
    justifyContent: 'center',
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1.5],
  },
  name: { color: colors.common.white },
  namePronounsWrapper: { gap: dimensions[1] },
  nameWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  pronounWrapper: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
  pronouns: { color: colors.monoVariants.chillGrey_4 },
  wrapper: { gap: dimensions[3] },
});

export default styles;
