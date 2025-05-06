import { colors, dimensions, stroke } from '@foundation';
import { Platform, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: stroke['md'],
  },
  infoText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  menuOption: {
    paddingVertical: dimensions[4],
  },
  menuSheetWrap: {
    gap: dimensions[3],
    paddingBottom: Platform.OS === 'ios' ? dimensions[2] : 0,
    paddingHorizontal: dimensions[5],
  },
  titleText: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
});

export default styles;
