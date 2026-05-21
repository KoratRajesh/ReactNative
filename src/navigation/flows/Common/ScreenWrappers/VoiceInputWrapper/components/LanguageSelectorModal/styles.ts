import { borderRadii, colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgWrap: StyleSheet.absoluteFillObject,
  // eslint-disable-next-line react-native/no-color-literals
  contentWrap: {
    backgroundColor: '#071C2C',
    borderRadius: borderRadii.lg,
    gap: dimensions[6],
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[11],
  },
  datingCoach: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: 60,
    position: 'absolute',
    top: -30,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  languageIcon: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  languageLabel: {
    color: colors.typography.tDisabled,
    flex: 1,
  },
  languageLabelSelected: {
    color: colors.common.white,
  },
  languageList: {
    flexDirection: 'column',
    marginTop: dimensions[4],
    minHeight: 80,
  },
  languageRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    paddingVertical: dimensions[4],
  },
  othersNotice: {
    backgroundColor: colors.common.black,
    borderTopLeftRadius: borderRadii.md,
    borderTopRightRadius: borderRadii.md,
    marginBottom: -dimensions[8],
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[3],
  },
  othersNoticeText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  radioInner: {
    backgroundColor: colors.background.tidalGreen,
    borderRadius: 5,
    height: 10,
    width: 10,
  },
  radioOuter: {
    alignItems: 'center',
    borderColor: colors.typography.tDisabled,
    borderRadius: 10,
    borderWidth: 2,
    height: 20,
    justifyContent: 'center',
    width: 20,
  },
  radioOuterSelected: {
    borderColor: colors.background.tidalGreen,
  },
  title: { color: colors.typography.tDisabled },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[10],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
