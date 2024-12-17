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
    paddingVertical: dimensions[2],
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  buttonText: {
    color: colors.primary.yaleBlue,
  },
  highlightWord: {
    color: colors.primary.blueShadesBlue_4,
    textAlign: 'center',
  },
  iconWraper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii['full'],
    height: 60,
    justifyContent: 'center',
    width: 60,
  },
  subtitle: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  title: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  titleWraper: { gap: 8 },
  wrapper: {
    alignItems: 'center',
    gap: dimensions[6],
  },
});

export default styles;
