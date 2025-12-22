import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const screenWidth = Dimensions.get('window').width;

const styles = StyleSheet.create({
  icon: {
    aspectRatio: 1,
    width: 62,
  },
  textWrapper: {
    gap: 4,
  },
  wrapper: {
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: 16,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 8,
    padding: 8,
    width: screenWidth - dimensions[5],
  },
});

export default styles;
