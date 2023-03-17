import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
    height: dimensions[8],
  },
  blurText: {
    height: 16,
    width: 100,
  },
  bottomSheet: {
    gap: dimensions[7],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[2.5],
  },
  bottomSheetBodyWrapper: {
    position: 'relative',
    width: '100%',
  },
  bottomSheetContent: {
    alignItems: 'center',
    gap: dimensions[6],
    width: '100%',
  },
  container: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.black,
    borderRadius: dimensions[4],
    borderWidth: 2,
    flexDirection: 'column',
    justifyContent: 'center',
    marginBottom: dimensions[1],
    marginHorizontal: dimensions[1],
    marginTop: dimensions[3],
  },
  descriptionText: {
    marginTop: dimensions[2],
    textAlign: 'center',
  },
  headingText: {
    color: colors.lilacPurple,
    marginTop: dimensions[4],
  },
  lockIcon: {
    height: 16,
    position: 'absolute',
    right: 0,
    width: 16,
  },
  otherUserAnswer: {
    marginHorizontal: dimensions[3],
  },
  otherUserWrapper: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    marginHorizontal: dimensions[2],
    marginTop: dimensions[2],
  },
  questionText: {
    marginTop: dimensions[2],
    textAlign: 'center',
  },
  selfUserWrapper: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    marginBottom: dimensions[2],
    marginHorizontal: dimensions[2],
    marginTop: dimensions[2],
  },
  wrapper: {
    flexDirection: 'column',
    justifyContent: 'center',
  },
});

export default styles;
