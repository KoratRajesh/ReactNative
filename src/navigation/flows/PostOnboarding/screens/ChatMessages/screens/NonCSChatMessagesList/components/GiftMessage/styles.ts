import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  lottie: {
    height: 46,
    width: 40,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  wrapper: {
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: dimensions[3],
    borderWidth: 1.2,
    marginLeft: 8,
    marginRight: 20,
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[1],
  },
});

export default styles;
