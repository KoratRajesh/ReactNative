import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  datingIntentionsWrapper: {
    borderRadius: dimensions[3],
    flexDirection: 'row',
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
  renderItemWrapper: {
    borderRadius: dimensions[2],
    flexDirection: 'row',
    gap: dimensions[1],
    paddingHorizontal: dimensions[2],
    paddingVertical: 10,
  },
  titleWrapper: {
    color: colors.typography.vampireBlack,
  },
  topWrapper: {
    flexDirection: 'row',
  },
  wrapper: {
    gap: dimensions[3],
    paddingLeft: dimensions[5],
    paddingRight: dimensions[5],
  },
});

export default styles;
