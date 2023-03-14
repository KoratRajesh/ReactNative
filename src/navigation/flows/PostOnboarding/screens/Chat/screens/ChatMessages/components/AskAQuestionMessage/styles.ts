import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
    height: dimensions[8],
  },
  container: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: dimensions[4],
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
