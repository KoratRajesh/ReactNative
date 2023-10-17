import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  extraQuery: {
    alignItems: 'center',
    gap: 12,
    marginBottom: 36,
    marginTop: 24,
  },
  faqWrapper: {
    backgroundColor: colors.white,
    borderRadius: dimensions[3],
    gap: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    paddingBottom: dimensions[3],
  },
  wrapper: {
    flex: 1,
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
