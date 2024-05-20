import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const BORDER_COLOR = '#A1B565';

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors._newColors.common.black,
    flex: 1,
    opacity: 0.7,
  },
  completedStyles: {
    alignItems: 'center',
    backgroundColor: colors._newColors.greenShades.greenDull1,
    justifyContent: 'center',
  },
  dottedLine: {
    height: 20,
    width: 32,
  },
  innerWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[5],
    gap: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  profilePic: {
    aspectRatio: 1,
    borderRadius: borderRadii['full'],
    height: dimensions[30],
  },
  profilePicWrapper: { alignItems: 'center', gap: dimensions[3] },
  step: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  stepsCard: {
    backgroundColor: colors._newColors.others.blueL5,
    borderRadius: dimensions[3],
    padding: dimensions[3],
  },
  stepsWrapper: {
    gap: dimensions[3],
  },
  text: { textAlign: 'center' },
  tickBorder: {
    borderColor: BORDER_COLOR,
    borderWidth: 1.6,
  },
  tickWrapper: {
    aspectRatio: 1,
    backgroundColor: colors._newColors.common.white,
    borderRadius: borderRadii.full,
    height: dimensions[5],
  },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
