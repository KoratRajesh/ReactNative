import { StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  buttonWrapper: {
    alignItems: 'center',
    backgroundColor: colors.background.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.xs,
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[2],
    height: dimensions[9],
    justifyContent: 'center',
  },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[2],
  },
});

export default styles;
