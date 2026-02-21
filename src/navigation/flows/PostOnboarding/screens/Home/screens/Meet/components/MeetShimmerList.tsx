import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, ScrollView } from 'react-native';
import { borderRadii, dimensions } from '@foundation';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

const CARD_WIDTH = 115;
const CARD_HEIGHT = 164;

const ProfileCardShimmer = () => (
  <View style={styles.cardContainer}>
    <ShimmerPlaceholder style={styles.imageShimmer} />
    <ShimmerPlaceholder style={styles.textShimmer} />
  </View>
);

const SectionShimmer = () => (
  <View style={styles.sectionContainer}>
    <ShimmerPlaceholder style={styles.titleShimmer} />
    <ScrollView
      horizontal
      contentContainerStyle={styles.listContent}
      showsHorizontalScrollIndicator={false}
    >
      {[...Array(5)].map((_, i) => (
        <ProfileCardShimmer key={`profile-shimmer-${i}`} />
      ))}
    </ScrollView>
  </View>
);

const MeetShimmerList = () => {
  return (
    <View style={styles.container}>
      {[...Array(3)].map((_, i) => (
        <SectionShimmer key={`section-shimmer-${i}`} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    gap: 2,
    height: CARD_HEIGHT,
    marginRight: dimensions[3],
    width: CARD_WIDTH,
  },
  container: {
    gap: dimensions[6],
    marginTop: dimensions[4],
  },
  imageShimmer: {
    borderRadius: borderRadii.md,
    height: CARD_HEIGHT - 20,
    width: CARD_WIDTH,
  },
  listContent: {
    paddingHorizontal: dimensions[5],
  },
  sectionContainer: {
    gap: dimensions[5],
  },
  textShimmer: {
    borderRadius: borderRadii.sm,
    height: 14,
    marginLeft: dimensions[2],
    width: '80%',
  },
  titleShimmer: {
    borderRadius: borderRadii.sm,
    height: 20,
    marginLeft: dimensions[5],
    width: 150,
  },
});

export default MeetShimmerList;
