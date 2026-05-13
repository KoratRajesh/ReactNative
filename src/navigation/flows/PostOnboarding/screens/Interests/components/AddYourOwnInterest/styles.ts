import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomSheetBodyWrapper: {
    position: 'relative',
    width: '100%',
  },
  buttonContainer: {
    alignItems: 'flex-end',
  },
  emojiButton: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    width: 44,
  },
  emojiInput: {
    textAlign: 'center',
    width: 50,
  },
  infoIcon: {
    transform: [{ scaleY: -1 }],
  },
  inputContainer: {
    flex: 1,
    gap: 8,
  },
  inputRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  insideContent: {
    gap: dimensions[6],
    width: '100%',
  },
  textInput: {
    // flex: 1,
  },
  warningContainer: {
    flexDirection: 'row',
    gap: dimensions[1],
  },
  warningText: {
    color: colors.semantics.cinnamonRed,
  },
  wrapper: {
    gap: dimensions[4],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
