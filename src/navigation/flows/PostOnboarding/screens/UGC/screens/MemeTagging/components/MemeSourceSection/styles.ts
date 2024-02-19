import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  headerWrapper: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  icon: { aspectRatio: 1, height: 16 },
  questionCircle: { aspectRatio: 1, height: dimensions[4], padding: 2 },
  tagsWrapper: { flexDirection: 'row', flexWrap: 'wrap', flex: 1, gap: 12 },
  wrapper: {
    gap: 16,
  },
});

export default styles;
