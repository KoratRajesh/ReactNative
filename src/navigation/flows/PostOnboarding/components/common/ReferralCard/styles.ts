import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1,
    borderRadius: dimensions[5],
    borderWidth: 1.5,
    width: dimensions[5],
  },
  buttonContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    // justifyContent: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  countContainer: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  logo: { height: dimensions[20], width: dimensions[19] },
  progressBarWrapper: {
    alignItems: 'center',
    borderRadius: dimensions[2],
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[2],
  },
  title: { color: colors.onyxBlue, flexWrap: 'wrap' },
  titleTextContainer: { flexDirection: 'column', flex: 1, gap: dimensions[1] },
  topContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
  },
  wrapper: {
    borderRadius: dimensions[5],
    flexDirection: 'column',
    gap: dimensions[4],
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[4],
  },
});

export default styles;
