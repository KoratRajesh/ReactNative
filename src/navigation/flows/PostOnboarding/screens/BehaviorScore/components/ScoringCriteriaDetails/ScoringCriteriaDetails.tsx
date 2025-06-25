import { View } from 'react-native';
import styles from './styles';
import { Show, StyledText } from '@components';
import { Props } from './types';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';

const insightsData = [
  {
    id: 1,
    title: 'Profile Quality',
    status: 'Low',
    description: 'Verified and complete profiles and get more likes than usual',
    negativeImage: require('@images/behaviour-score/meme-negative.webp'),
    positiveImage: require('@images/behaviour-score/meme-positive.webp'),
    progress: 52,
  },
  {
    id: 2,
    title: 'Swipe Behavior',
    status: 'Good',
    description:
      'Swipe memes regularly, it helps us know your vibe and show better profiles',
    negativeImage: require('@images/behaviour-score/meme-negative.webp'),
    positiveImage: require('@images/behaviour-score/meme-positive.webp'),
  },
  {
    id: 3,
    title: 'Trust & Safety',
    status: 'Good',
    description:
      'Avoid behavior that could make others feel unsafe or uncomfortable.',
    negativeImage: require('@images/behaviour-score/meme-negative.webp'),
    positiveImage: require('@images/behaviour-score/meme-positive.webp'),
  },
];

const ScoringCriteriaDetails = ({ title }: Props) => {
  console.log(title);
  return (
    <View style={styles.wrapper}>
      <View style={styles.insideWrap}>
        <FastImage
          source={require('@images/behaviour-score/meter.webp')}
          style={styles.meterIcon}
        />
        <StyledText variant="h3">Scoring criteria</StyledText>
      </View>
      <View style={styles.criteriaDetailWrap}>
        {insightsData.map((item) => (
          <InsightCard key={item.id} item={item} />
        ))}
      </View>
    </View>
  );
};

const InsightCard = ({ item }: { item: typeof insightsData[0] }) => {
  const isGood = item.status === 'Good';
  return (
    <View style={styles.infoCardWrapper}>
      <View style={styles.infoCard}>
        <View style={styles.cardContent}>
          <View style={styles.cardLeft}>
            <View style={styles.cardTitleWrap}>
              <StyledText style={styles.cardTitle} variant="h4">
                {item.title}
              </StyledText>
              <StatusChip status={item.status} />
            </View>
            <StyledText style={styles.cardDescription} variant="b2-m">
              {item.description}
            </StyledText>
          </View>
          <View style={styles.cardRight}>
            <Show
              when={item.progress === undefined}
              fallback={
                <View style={styles.progressWrapper}>
                  {/* <StyledText style={styles.progressText}>
                  {item.progress}%
                </StyledText> */}
                  <FastImage
                    resizeMode="contain"
                    source={require('@images/behaviour-score/name-shimmer.webp')}
                    style={styles.nameShimmer}
                  />
                </View>
              }
            >
              <FastImage
                resizeMode="contain"
                source={isGood ? item.positiveImage : item.negativeImage}
                style={styles.cardImage}
              />
            </Show>
          </View>
        </View>
      </View>
    </View>
  );
};

const StatusChip = ({ status }: { status: string }) => {
  const isGood = status === 'Good';
  return (
    <View
      style={[
        styles.statusPill,
        {
          backgroundColor: isGood
            ? colors.semantics.aquaGreenGreen_2
            : colors.semantics.cinnamonRedRed_2,
          borderColor: isGood
            ? colors.semantics.aquaGreenGreen_1
            : colors.semantics.cinnamonRedRed_1,
        },
      ]}
    >
      <StyledText
        style={{
          color: isGood ? colors.semantics.typoGreen : colors.semantics.typoRed,
        }}
      >
        {status}
      </StyledText>
    </View>
  );
};

export default ScoringCriteriaDetails;
