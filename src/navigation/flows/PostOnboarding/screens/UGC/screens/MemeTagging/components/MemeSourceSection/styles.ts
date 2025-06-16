import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  icon: { aspectRatio: 1, height: dimensions[4] },
  questionCircle: {
    aspectRatio: 1,
    height: dimensions[4],
    padding: dimensions[0.5],
  },
  tagsWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    flex: 1,
    gap: dimensions[3],
  },
  wrapper: {
    gap: dimensions[4],
  },
});

export default styles;
