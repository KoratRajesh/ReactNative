import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const screenWidth = Dimensions.get('window').width;

const styles = StyleSheet.create({
  icon: {
    aspectRatio: 1,
    left: 8,
    position: 'absolute',
    top: 8,
    width: 64,
  },
  infoText: {
    color: colors.typography.onyx,
  },
  textWrapper: {
    gap: 4,
    marginLeft: 80,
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
