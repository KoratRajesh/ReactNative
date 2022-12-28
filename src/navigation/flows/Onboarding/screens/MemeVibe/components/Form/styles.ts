import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  cardTitle: { alignSelf: 'center' },
  selectionTextDescription: {
    color: colors.onyx,
    textAlign: 'center',
  },
  selectionTextSection: { alignItems: 'center' },
  selectionTextTitle: {
    color: colors.vampireBlack,
    marginBottom: dimensions[1],
  },
});

export default styles;
