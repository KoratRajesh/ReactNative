import { StyleSheet } from 'react-native';
import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  categoryBottom: {
    paddingBottom: 16,
  },
  categoryTop: {
    paddingTop: 16,
  },
  faqText: {
    color: colors.primary.yaleBlue,
  },
  textWrapper: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
  wrapper: {
    gap: dimensions[6],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[2],
  },
});

export default styles;
