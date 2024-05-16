import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  extraQuery: {
    alignItems: 'center',
    gap: dimensions[3],
    marginBottom: dimensions[9],
    marginTop: dimensions[6],
  },
  faqWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[3],
    gap: dimensions[4],
    marginTop: dimensions[3],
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
