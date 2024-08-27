import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  icon: {
    alignSelf: 'flex-start',
    transform: [{ scaleY: -1 }],
  },
  textWrapper: {
    flex: 1,
    gap: dimensions[1],
  },
  wrapper: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[3],
  },
});

export default styles;
