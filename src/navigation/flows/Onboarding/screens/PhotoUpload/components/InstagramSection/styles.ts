import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';
const CONNECT_TEXT_COLOR = '#0F5E92';

const styles = StyleSheet.create({
  connect: {
    color: CONNECT_TEXT_COLOR,
  },
  instagram: {
    alignItems: 'center',

    borderRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[1],
  },
  instagramImage: {
    height: dimensions[8],
    width: dimensions[8],
  },
  instagramText: {
    alignItems: 'flex-start',
    flexDirection: 'column',
    justifyContent: 'center',
  },

  text: {
    color: colors.vampireBlack,
  },
});

export { styles };
