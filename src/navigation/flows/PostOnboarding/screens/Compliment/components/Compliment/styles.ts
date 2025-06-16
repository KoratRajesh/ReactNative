import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: { aspectRatio: 1, borderRadius: dimensions[1] },
  innerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  remainingCount: {
    color: colors.typography.blueDisabled_2,
    position: 'absolute',
    right: dimensions[3],
    textAlign: 'center',
    top: dimensions[3],
    width: 24,
  },
  text: { color: colors.typography.onyx, flex: 1 },
  thunderIcon: { aspectRatio: 1, height: 20 },
  wrapper: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.xs,
    borderWidth: borderWidths.thick,
    height: dimensions[22],
    marginHorizontal: dimensions[2],
  },
});

export default styles;
