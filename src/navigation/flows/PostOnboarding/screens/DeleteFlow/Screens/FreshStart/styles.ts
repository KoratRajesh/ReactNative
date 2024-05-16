import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    marginBottom: dimensions[3],
  },
  infoWrapper: {
    alignItems: 'center',
    backgroundColor: colors.cardGreenColor,
    borderColor: colors.darkGreen,
    borderRadius: 12,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: dimensions[2],
    padding: 12,
  },
  innerWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: 12,
    gap: dimensions[4],

    marginTop: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  listText: {
    color: colors._newColors.typography.onyx,
  },
  outerWrapper: {
    backgroundColor: colors.blueL5,
    borderRadius: 20,
    gap: dimensions[3],

    padding: 20,
  },
});

export default styles;
