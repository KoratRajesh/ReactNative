import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  answerBoxWrapper: { position: 'relative' },
  answerForm: { gap: dimensions[7] },
  footer: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  headerSubtitle: {
    color: colors._newColors.typography.vampireBlack,
    flexWrap: 'wrap',
    flex: 1,
  },
  headerWrapper: {
    marginBottom: dimensions[7],
    marginTop: dimensions[2],
  },
  quoteImage: {
    height: dimensions[7],
    position: 'absolute',
    resizeMode: 'contain',
    right: dimensions[2],
    top: -dimensions[2],
    width: dimensions[10],
  },
  remainingCharacters: { color: colors._newColors.typography.onyx },
  wrapper: {
    gap: dimensions[7],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[2],
  },
});

export default styles;
