import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bulb: {
    height: dimensions[6],
    width: dimensions[5],
  },
  bulbWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[1],
    maxHeight: dimensions[8],
    maxWidth: dimensions[8],
    paddingHorizontal: dimensions[1.5],
    paddingVertical: dimensions[1],
  },
  text: {
    flex: 1,
  },
  wrapper: {
    backgroundColor: colors._newColors.others.blueL5,
    borderRadius: dimensions[2],
    flexDirection: 'row',
    gap: 12,
    padding: dimensions[3],
  },
});

export default styles;
