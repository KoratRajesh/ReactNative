import { Dimensions, StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  card: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: 16,
    justifyContent: 'center',
    left: 20,
    overflow: 'hidden',
    paddingBottom: 12,
    width: Dimensions.get('screen').width - 40,
  },
  carouselWrap: {
    paddingTop: 12,
  },
  divider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: 1.2,
    marginVertical: 12,
    width: '100%',
  },
  header: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    flexDirection: 'row',

    justifyContent: 'center',
    padding: 12,
    width: '100%',
  },
  insightText: {
    color: colors.typography.vampireBlack,
    justifyContent: 'center',
    textAlign: 'center',
  },
  lottie: {
    height: 20,
    width: 150,
  },
  photoAvatar: {
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: 12,
    borderWidth: 1.2,
    height: 24,
    width: 24,
  },
  povHeaderText: {
    color: colors.primary.blueShadesBlue_4,
  },
  povItemWrap: {
    flex: 1,
    justifyContent: 'center',
    marginHorizontal: dimensions[3],
  },
});

export default styles;
