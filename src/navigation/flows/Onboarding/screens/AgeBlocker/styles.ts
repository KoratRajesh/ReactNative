import { dimensions, colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  cardWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[5],
    gap: dimensions[6],
    padding: dimensions[4],
  },
  email: { textDecorationLine: 'underline' },
  extraInfo: {
    flexDirection: 'row',
    gap: 4,
    paddingBottom: 32,
    paddingHorizontal: 20,
  },
  gif: { alignSelf: 'center', height: dimensions[29], width: dimensions[23] },
  helperText: { color: colors.typography.onyx, textAlign: 'center' },
  infoIcon: { height: 12, transform: [{ scaleY: -1 }] },
  input: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: dimensions[2],
    borderWidth: 1.2,
    marginTop: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    width: '100%',
  },
  inputPlaceholder: {
    color: colors.typography.tDisabled,
  },
  inputText: {
    color: colors.typography.vampireBlack,
  },
  text: { alignSelf: 'center' },
  textWrapper: { flexDirection: 'row', flex: 1, gap: 4 },
  titleWrapper: { gap: dimensions[4] },
  tncText: { alignSelf: 'center', color: colors.primary.yaleBlue },
  wrapper: {
    flex: 1,
    gap: dimensions[6],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
