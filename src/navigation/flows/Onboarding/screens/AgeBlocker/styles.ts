import { dimensions, colors, borderRadii, borderWidths } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  cardWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[5],
    gap: dimensions[6],
    padding: dimensions[4],
    paddingVertical: dimensions[5],
  },
  centerInfo: { alignItems: 'center' },
  chatWithUsButton: { alignSelf: 'center' },
  chatWithUsInfo: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  email: { textDecorationLine: 'underline' },
  extraInfo: {
    flexDirection: 'row',
    gap: 4,
    paddingBottom: 32,
    paddingHorizontal: 20,
  },
  // gif: { alignSelf: 'center', height: dimensions[15], width: dimensions[15] },
  gif: {
    alignSelf: 'center',
    height: dimensions[15],
    width: dimensions[15],
  },
  header: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
  headingWrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  helperText: { color: colors.typography.onyx, textAlign: 'center' },
  infoIcon: { height: 12, transform: [{ scaleY: -1 }] },
  infoText: { gap: dimensions[3] },
  infoTitleText: { color: colors.typography.vampireBlack },
  // helperText: { color: colors.typography.onyx, textAlign: 'center' },
  // infoTitleText: { color: colors.typography.vampireBlack, textAlign: 'center' },
  infoWrap: { gap: dimensions[5] },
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
  over18InfoWrapper: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.md,
    borderWidth: borderWidths.normal,
    gap: dimensions[5],
    marginTop: dimensions[10],
    paddingHorizontal: dimensions[2.5],
    paddingVertical: dimensions[5],
  },
  tncText: { alignSelf: 'center', color: colors.primary.yaleBlue },
  wrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: dimensions[4],
  },
});

export default styles;
