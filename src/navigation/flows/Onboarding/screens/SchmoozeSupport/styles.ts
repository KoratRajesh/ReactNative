import { dimensions, colors, borderRadii, borderWidths } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  addDocWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.md,
    borderStyle: 'dashed',
    borderWidth: borderWidths.thicker,
    gap: dimensions[2],
    height: dimensions[50],
    justifyContent: 'center',
    padding: dimensions[4],
  },
  dobViewWrap: {
    gap: dimensions[4],
  },
  infoIcon: { transform: [{ scaleY: -1 }] },
  insideWrap: {
    gap: dimensions[4],
  },
  proofDOB: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  wrapper: {
    flex: 1,
    gap: dimensions[8],
    padding: dimensions[5],
  },
});

export default styles;
