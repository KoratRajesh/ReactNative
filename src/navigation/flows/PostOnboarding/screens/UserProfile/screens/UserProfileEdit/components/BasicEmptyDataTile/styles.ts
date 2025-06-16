import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[2],
  },
  headingText: {
    color: colors.primary.yaleBlue,
    flex: 1,
  },
  icon: { aspectRatio: 1, height: dimensions[5] },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.background.white,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[4],
  },
});

export default styles;
