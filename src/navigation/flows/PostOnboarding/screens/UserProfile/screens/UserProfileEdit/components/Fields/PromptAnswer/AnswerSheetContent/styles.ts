import { StyleSheet } from 'react-native';
import {
  colors,
  dimensions,
  gridSystem,
} from '@schmoozedating/oasis/foundation';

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
    gap: dimensions[2],
  },
  headerSubtitle: { color: colors.onyx },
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
  remainingCharacters: { color: colors.onyx },
  wrapper: {
    gap: dimensions[7],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[2],
  },
});

export default styles;
