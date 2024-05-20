import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    marginBottom: dimensions[3],
  },
  innerWrapper: {
    alignItems: 'center',
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: 12,
    borderWidth: 1.2,
    gap: dimensions[4],
    marginTop: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  outerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: 20,
    gap: dimensions[3],
    padding: 20,
  },
});

export default styles;
