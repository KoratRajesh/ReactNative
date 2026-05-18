import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  avatar: {
    borderRadius: borderRadii.full,
    height: dimensions[14],
    width: dimensions[14],
  },
  botLastMessage: {
    color: colors.typography.onyx,
    flexShrink: 1,
    marginRight: dimensions[2],
  },
  callButton: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: dimensions[2],
  },
  callButtonAnimated: {
    alignContent: 'center',
    backgroundColor: colors.semantics.aquaGreen,
    borderRadius: borderRadii.full,
    height: 24,
    justifyContent: 'center',
    marginLeft: dimensions[2],
    width: 24,
  },
  callButtonImage: {
    alignSelf: 'center',
    height: dimensions[3],
    width: dimensions[3],
  },
  callIcon: {
    height: dimensions[6],
    width: dimensions[6],
  },
  card: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    paddingBottom: dimensions[2],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
  cardText: {
    flexShrink: 1,
    gap: dimensions[1],
  },
  centered: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  container: {
    paddingBottom: dimensions[20],
    paddingTop: dimensions[2],
  },
  subtitle: {
    color: colors.typography.typoSecondary,
    flexShrink: 1,
    marginRight: dimensions[2],
  },
});

export default styles;
