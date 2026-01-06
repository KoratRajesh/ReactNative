import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const screenWidth = Dimensions.get('window').width;

const styles = StyleSheet.create({
  icon1: {
    height: 60,
    width: 64,
  },
  icon2: {
    height: 60,
    width: 55,
  },
  infoText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  textWrapper: {
    alignItems: 'center',
    gap: dimensions[2],
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: 16,
    borderWidth: 1.2,
    gap: 16,
    padding: 12,
    width: screenWidth - dimensions[5],
  },
});

export default styles;
