import { StyleSheet } from 'react-native';
import { colors, dimensions } from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  cardTitle: { alignSelf: 'center' },
  sectionsWrapper: { gap: dimensions[4] },
  selectionTextDescription: {
    color: colors.onyx,
    textAlign: 'center',
  },
  selectionTextSection: { alignItems: 'center' },
  selectionTextTitle: {
    color: colors.vampireBlack,
    marginBottom: dimensions[1],
  },
  wrapper: { gap: dimensions[5] },
});

export default styles;
