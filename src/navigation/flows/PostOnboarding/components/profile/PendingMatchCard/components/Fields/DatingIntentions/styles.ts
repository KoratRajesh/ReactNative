import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  datingIntentionsWrapper: {
    borderRadius: dimensions[3],
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[2],
    padding: 12,
    width: '100%',
  },
  descriptionWrapper: {
    color: colors.typography.onyx,
  },
  icon: {
    height: dimensions[5],
    width: dimensions[5],
  },
  innerWrapper: {
    flex: 1,
    rowGap: 4,
  },
  titleWrapper: {
    color: colors.typography.vampireBlack,
  },
});

export default styles;
