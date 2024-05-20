import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  complimentButton: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  complimentText: {
    color: colors._newColors.greenShades.gShadesGreen_3,
  },
  complimentView: {
    alignItems: 'center',
    alignSelf: 'flex-end',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  wrapper: {
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
  },
});

export default styles;
