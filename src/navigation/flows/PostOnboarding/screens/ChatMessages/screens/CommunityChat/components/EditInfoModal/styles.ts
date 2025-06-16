import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';
const bgColor = '#0A3C5E';
const styles = StyleSheet.create({
  background: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black + convertBase100ToHex(75),
  },
  innerWrapper: { paddingHorizontal: dimensions[5] },
  menu: {
    alignItems: 'center',
    backgroundColor: bgColor,
    borderRadius: borderRadii.full,
    marginLeft: 'auto',
    maxWidth: dimensions[10],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[2],
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
