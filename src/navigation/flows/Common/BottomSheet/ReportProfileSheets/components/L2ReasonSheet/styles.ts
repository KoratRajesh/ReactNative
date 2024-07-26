import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: dimensions[2],
    flexDirection: 'row',
    gap: dimensions[3],
    padding: dimensions[2],
  },
  headerTextWrapper: {
    gap: dimensions[1],
  },
  listItem: {
    flexDirection: 'row',
    gap: dimensions[2],
    paddingVertical: dimensions[4],
  },
  text: {
    color: colors.typography.onyx,
    flex: 1,
  },
  wrapper: {
    gap: dimensions[4],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
});

export default styles;
