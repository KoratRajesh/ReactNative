import { StyleSheet, View } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const CARD_WIDTH = 100;
const CARD_HEIGHT = 140;

const ProfileCardPlaceholder = () => <View style={styles.card} />;

const MeetSearchingState = () => {
  return (
    <View style={styles.container}>
      <View style={styles.cardsContainer}>
        {[...Array(3)].map((_, i) => (
          <ProfileCardPlaceholder key={`box-${i}`} />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.common.white_8,
    borderRadius: borderRadii.md,
    height: CARD_HEIGHT,
    width: CARD_WIDTH,
  },
  cardsContainer: {
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'center',
    paddingVertical: dimensions[4],
  },
  container: {
    alignItems: 'center',
    width: '100%',
  },
});

export default MeetSearchingState;
