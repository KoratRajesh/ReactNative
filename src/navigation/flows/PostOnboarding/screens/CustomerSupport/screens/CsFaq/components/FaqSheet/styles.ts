import { StyleSheet } from 'react-native';
import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  faqText: {
    color: colors.primary.yaleBlue,
  },
  innerWrapper: {
    gap: dimensions[4],
  },
  scrollView: {
    gap: dimensions[4],
  },
  textWrapper: {
    paddingVertical: dimensions[1.5],
  },
  wrapper: {
    gap: dimensions[6],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[2],
  },
});

export default styles;
