import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  dodgeText: {
    alignSelf: 'center',
    color: colors._newColors.common.white,
    flexWrap: 'wrap',
    flex: 1,
  },
  footer: {
    alignItems: 'center',
    backgroundColor: colors._newColors.greenShades.matchRecCard,
    flexDirection: 'row',
    gap: dimensions[2],
    height: 69,
    padding: 8,
  },
  innerInsights: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    gap: 6,
    justifyContent: 'space-between',
  },
  insights: {
    borderRadius: 12,
    flexDirection: 'row',
    gap: 8,
    padding: 8,
  },
  profilePicture: { aspectRatio: 1, borderRadius: 8, height: 32 },
  upperDodgeContainer: {
    alignItems: 'center',
    borderRadius: 12,
    flexDirection: 'row',
    gap: dimensions[2],
    padding: 8,
  },
});

export default styles;
