import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';
const CONNECT_TEXT_COLOR = '#086C96';

const styles = StyleSheet.create({
  connect: {
    color: CONNECT_TEXT_COLOR,
  },
  instagram: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[4],
  },
  instagramImage: {
    height: dimensions[7],
    width: dimensions[7],
  },
  instagramText: {
    alignItems: 'flex-start',
    flexDirection: 'column',
    justifyContent: 'center',
  },

  text: {
    color: colors.onyx,
  },
});

export { styles };
