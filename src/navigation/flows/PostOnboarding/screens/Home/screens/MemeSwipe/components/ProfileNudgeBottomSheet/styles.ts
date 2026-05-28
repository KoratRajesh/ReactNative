import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    borderRadius: borderRadii.full,
    height: '100%',
    width: '100%',
  },
  avatarContainer: {
    alignItems: 'center',
    aspectRatio: 1,
    height: 90,
    justifyContent: 'center',
  },
  bodyWrapper: {
    width: '100%',
  },
  centerText: {
    textAlign: 'center',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    width: '100%',
  },
  divider: {
    backgroundColor: colors.common.black,
    height: 1,
    opacity: 0.1,
    width: '100%',
  },
  flexCenter: {
    alignItems: 'center',
    flex: 1,
  },
  headerContainer: {
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 24,
  },
  headerViewWrapper: {
    alignItems: 'center',
    width: '100%',
  },
  languageContainer: {
    width: '100%',
  },
  languageCounter: {
    color: colors.typography.typoSecondary,
    marginTop: 2,
  },
  languageSelectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2.5],
    marginBottom: dimensions[3.5],
  },
  languages: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[3],
    justifyContent: 'center',
    paddingVertical: 20,
  },
  languagesZIndex: {
    elevation: 1,
    zIndex: 1,
  },
  lifestyleContainer: {
    gap: 20,
  },
  saveBtnPadding: {
    paddingTop: 8,
  },
  saveBtnPaddingLanguage: {
    paddingTop: 12,
  },
  schmoozeSeal: {
    aspectRatio: 1,
    bottom: -4,
    height: 40,
    position: 'absolute',
    right: -9,
  },
  searchLanguagesWrapper: {
    elevation: 10,
    zIndex: 10,
  },
  section: {
    gap: 12,
    width: '100%',
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  sectionIcon: {
    height: 20,
    width: 20,
  },
  sectionIconWrap: {
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderRadius: borderRadii.full,
    padding: 4,
  },
  wrapper: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
  },
});
export default styles;
