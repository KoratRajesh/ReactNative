import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    // backgroundColor: colors.common.white,
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii['md'],
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: dimensions[4],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[3],
  },
});

export default styles;
