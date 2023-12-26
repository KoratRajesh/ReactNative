import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
    backgroundColor: colors.darkGreen,
    flexDirection: 'row',
    gap: dimensions[2],
    height: 69,
    padding: 8,
  },
  innerInsights: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  insights: {
    borderRadius: 12,
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    padding: 12,
  },
  profilePicture: { aspectRatio: 1, borderRadius: 8, height: 32 },
});

export default styles;
