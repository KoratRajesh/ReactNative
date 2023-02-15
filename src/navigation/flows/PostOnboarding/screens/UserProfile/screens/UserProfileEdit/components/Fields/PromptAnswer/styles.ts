import { StyleSheet } from 'react-native';
import {
  borderRadii,
  colors,
  dimensions,
} from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  answer: { color: colors.vampireBlack },
  buttonWrapper: { alignSelf: 'flex-start' },
  cardWrapper: {
    backgroundColor: colors.titanPurple,
    borderRadius: borderRadii['sm'],
    gap: dimensions[1],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[4],
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  headerText: {
    color: colors.onyx,
    flex: 1,
  },
  wrapper: { gap: dimensions[7] },
});

export default styles;
