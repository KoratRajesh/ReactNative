import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  animatedWrapper: {
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
  },
  complimentButton: {
    aspectRatio: 1,
    height: dimensions[3],
  },
  complimentText: {
    color: colors.greenShades.gShadesGreen_3,
    height: 18,
    textAlign: 'center',
  },
  complimentView: {
    flexDirection: 'row',
    gap: 12,
  },
  container: {
    flex: 1,
    height: 18,
    overflow: 'hidden',
  },
  wrapper: {
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
  },
});

export default styles;
