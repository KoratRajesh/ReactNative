import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: {
    aspectRatio: 1,
    height: 12,
  },
  leftElement: {
    marginRight: 'auto',
  },
  memeInfoText: { color: colors._newColors.common.white },
  memeModaration: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  rightElement: {
    marginLeft: 'auto',
  },
  wrapper: {
    flexDirection: 'row',
    flex: 1,
    paddingHorizontal: 4,
  },
});

export default styles;
