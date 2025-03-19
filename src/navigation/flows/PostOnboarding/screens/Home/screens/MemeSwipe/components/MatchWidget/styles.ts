import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderBottomEndRadius: borderRadii['sm'],
    borderColor: colors.divider.dividerBlueDiv,
    borderTopEndRadius: borderRadii['sm'],
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: dimensions[4],
    height: 52,
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
  },
});

export default styles;
