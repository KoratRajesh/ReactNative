import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgImage: {
    aspectRatio: 1,
    height: dimensions[7],
  },
  title: {
    color: colors.typography.vampireBlack,
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.sm,
    borderWidth: borderWidths.thin,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'space-between',
    overflow: 'hidden',
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
});

export default styles;
