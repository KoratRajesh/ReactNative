import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const bg_color = 'rgba(91, 91, 91, 0.35)';

const styles = StyleSheet.create({
  buttonWrapper: {
    alignItems: 'center',
    backgroundColor: bg_color,
    borderRadius: borderRadii['full'],
    justifyContent: 'center',
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1.5],
    // overflow: 'hidden',
  },
  name: { color: colors.common.white },
  namePronounsWrapper: { gap: dimensions[1] },
  nameWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  pronounWrapper: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
  pronouns: { color: colors.monoVariants.chillGrey_4 },
  wrapper: { gap: dimensions[3] },
});

export default styles;
