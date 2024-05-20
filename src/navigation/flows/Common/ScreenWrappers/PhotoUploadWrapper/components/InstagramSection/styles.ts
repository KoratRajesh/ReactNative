import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  connect: {
    color: colors._newColors.primary.yaleBlue,
  },
  instagram: {
    alignItems: 'center',

    borderRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[3],
    marginTop: dimensions[4],
    paddingHorizontal: dimensions[4],
  },
  instagramImage: {
    height: dimensions[8],
    width: dimensions[8],
  },
  instagramText: {
    alignItems: 'flex-start',
    flexDirection: 'column',
    gap: dimensions[1],
    justifyContent: 'center',
  },

  text: {
    color: colors._newColors.typography.vampireBlack,
  },
});

export { styles };
