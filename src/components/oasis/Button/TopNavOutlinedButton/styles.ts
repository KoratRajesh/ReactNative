import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.common.transparent,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii['full'],
    borderWidth: 1.2,
    height: dimensions[8],
    justifyContent: 'center',
    padding: dimensions[2],
  },
});

export default styles;
