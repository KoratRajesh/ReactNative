import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1,
    borderColor: colors.paleBlue,
    borderRadius: dimensions[5],
    borderWidth: 1.5,
    width: dimensions[7],
  },
  buttonContainer: { flexDirection: 'column', gap: dimensions[3] },
  countContainer: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  logo: { height: dimensions[20], width: dimensions[19] },
  progressBarWrapper: {
    alignItems: 'center',
    backgroundColor: colors.blueL3,
    borderRadius: dimensions[2],
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[3],
  },
  title: { color: colors.onyxBlue, flexWrap: 'wrap' },
  titleTextContainer: { flexDirection: 'column', flex: 1, gap: dimensions[1] },
  topContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  wrapper: {
    borderRadius: dimensions[5],
    flexDirection: 'column',
    gap: dimensions[6],
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[5],
  },
});

export default styles;
