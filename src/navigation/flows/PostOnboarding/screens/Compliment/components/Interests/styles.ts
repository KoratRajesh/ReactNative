import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  chipInside: {
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1.5],
  },
  chipText: {
    color: colors.typography.blueDivText,
  },
  chipWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
    paddingHorizontal: dimensions[3],
  },
  insideWrap: {
    alignItems: 'center',
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderColor: colors.monoVariants.chillGrey_2,
    borderRadius: borderRadii.md,
    borderWidth: borderWidths.thin,
    gap: dimensions[4],
    height: 267,
    justifyContent: 'center',
    padding: dimensions[4],
    width: Dimensions.get('window').width - 48,
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
});

export default styles;
