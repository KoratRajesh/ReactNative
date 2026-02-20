import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgWrap: StyleSheet.absoluteFillObject,
  contentWrap: {
    backgroundColor: colors.background.arcticBlue,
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
  languageList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[3],
    marginTop: dimensions[4],
    minHeight: 80,
  },
  title: { color: colors.primary.yaleBlue },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[7],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
