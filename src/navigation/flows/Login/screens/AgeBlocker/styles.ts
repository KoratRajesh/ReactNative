import { dimensions, colors, borderRadii, borderWidths } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  cardWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[5],
    gap: dimensions[6],
    paddingHorizontal: dimensions[4],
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
    gap: dimensions[1],
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
  gif: { alignSelf: 'center', height: dimensions[15], width: dimensions[15] },
  helpIcon: {
    height: dimensions[4],
    width: dimensions[4],
  },
  helperText: { color: colors.typography.onyx, textAlign: 'center' },
  infoIcon: { height: dimensions[3], transform: [{ scaleY: -1 }] },
  infoText: { gap: dimensions[3] },
  infoTitleText: { color: colors.typography.vampireBlack },
  infoWrap: { gap: dimensions[5] },
  input: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: dimensions[2],
    borderWidth: 1.2,
    marginTop: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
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
  text: { alignSelf: 'center' },
  textWrapper: { flexDirection: 'row', flex: 1, gap: 4 },
  titleWrapper: { gap: dimensions[4] },
  tncText: { alignSelf: 'center', color: colors.primary.yaleBlue },
  wrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: dimensions[4],
  },
});

export default styles;
