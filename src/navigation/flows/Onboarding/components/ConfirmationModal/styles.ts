import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii['full'],
    borderWidth: borderWidths['medium'],
    flex: 1,
    height: 36,
    justifyContent: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  buttonText: {
    color: colors.primary.yaleBlue,
  },
  iconWraper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii['full'],
    height: 60,
    justifyContent: 'center',
    width: 60,
  },
  primaryButtonWrap: {
    flex: 1,
  },
  subtitle: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  title: {
    textAlign: 'center',
  },
  titleWraper: { gap: 8 },
  withIcon: { gap: dimensions[6] },
  withoutIcon: { gap: dimensions[5], paddingVertical: dimensions[2] },
  wrapper: {
    alignItems: 'center',
  },
});

export default styles;
