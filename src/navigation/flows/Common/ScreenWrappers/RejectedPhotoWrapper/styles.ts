import { borderRadii, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1,
    borderRadius: dimensions[5],
    borderWidth: 1.5,
    width: dimensions[5],
  },
  buttonContainer: { flexDirection: 'column', gap: dimensions[3] },
  cardWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: 20,
    gap: dimensions[3],
    justifyContent: 'center',
    padding: dimensions[5],
    width: Dimensions.get('screen').width - 40,
  },
  challengeIcon: {
    height: 32,
    width: 32,
  },
  challengeInnerWrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
    padding: dimensions[4],
  },
  challengeText: {
    flex: 1,
    flexWrap: 'wrap',
  },
  challengeWrapper: {
    backgroundColor: colors._newColors.others.blueL5,
    borderRadius: dimensions[3],

    marginTop: 16,
    width: '100%',
  },
  countContainer: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  divider: {
    backgroundColor: colors._newColors.divider.dividerBlueDiv,
    height: 1.2,
    width: '100%',
  },
  images: {
    borderRadius: borderRadii['full'],
    height: 160,
    width: 160,
  },
  incognitoStatus: {
    color: colors._newColors.typography.onyx,
    textAlign: 'center',
  },
  incognitoText: { alignSelf: 'center', marginTop: dimensions[2] },
  statusText: {
    marginTop: 16,
    textAlign: 'center',
  },
  unreadWrapper: {
    backgroundColor: colors._newColors.semantics.cinnamonRed,
    borderColor: colors._newColors.common.white,
    borderRadius: borderRadii['full'],
    borderWidth: 1.2,
    height: dimensions[3],
    position: 'absolute',
    right: dimensions[1.5],
    top: dimensions[1.5],
    width: dimensions[3],
  },
  uploadWrapper: {
    marginTop: 16,
    width: '100%',
  },
  warning: {
    height: 32,
    left: Dimensions.get('screen').width / 2 + 20,
    position: 'absolute',
    top: 140,
    width: 32,
  },
  wrapper: { alignContent: 'center', flex: 1, justifyContent: 'center' },
});

export default styles;
