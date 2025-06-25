import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_1,
    flexDirection: 'row',
    gap: dimensions[4],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  listWrapper: { gap: dimensions[5] },
  wrapper: {
    gap: dimensions[6],
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
