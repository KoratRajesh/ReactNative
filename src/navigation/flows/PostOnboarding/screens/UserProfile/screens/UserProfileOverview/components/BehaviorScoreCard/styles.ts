import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  infoText: {
    color: colors.background.white,
    flex: 1,
  },
  infoWrap: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: dimensions[3],
  },
  lottie: {
    height: '100%',
    width: '100%',
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_1,
    borderRadius: borderRadii.md,
    height: dimensions[18],
  },
});

export default styles;
