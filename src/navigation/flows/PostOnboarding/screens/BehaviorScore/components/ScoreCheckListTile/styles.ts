import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  infoText: { color: colors.typography.vampireBlack, flex: 1 },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: borderRadii.md,
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[3],
    padding: dimensions[3],
  },
});

export default styles;
