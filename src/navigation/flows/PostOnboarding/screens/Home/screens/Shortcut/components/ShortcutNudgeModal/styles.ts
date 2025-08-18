import { colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  contentWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[5],
    bottom: 50,
    overflow: 'hidden',
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[7],
    position: 'absolute',
    width: '100%',
  },
  descriptionText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  headerIcon: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: 60,
  },
  infoWrap: { gap: 12 },
  outerWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.black + convertBase100ToHex(80),
    height: '100%',
    padding: dimensions[5],
    width: '100%',
  },
  timerWrapper: {
    position: 'absolute',
    right: 12,
    top: 12,
  },
  titleText: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  waitaMinuteText: { color: colors.background.white },
  wrapper: {
    gap: 20,
  },
});

export default styles;
