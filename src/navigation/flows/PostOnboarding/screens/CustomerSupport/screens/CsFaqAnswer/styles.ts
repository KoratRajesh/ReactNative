import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  innerWrapper: {
    flex: 1,
    gap: dimensions[7],
  },
  queryContainer: {
    gap: dimensions[4],
  },
  questionWrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: dimensions[3],
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'space-between',
    padding: dimensions[3],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
