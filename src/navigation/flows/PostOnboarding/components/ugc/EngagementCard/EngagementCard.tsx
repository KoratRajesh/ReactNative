import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { Show, StyledText } from '@components';
import { styles } from './styles';
import type { Props } from './types';
import { useFetchUgcProfile } from '@hooks';
const EngagementCard = ({ totalMemes, rightSwipes }: Props) => {
  const { data: ugcProfile } = useFetchUgcProfile({
    select: (data) => data.ugcUser,
  });
  const isFeaturedCreator = ugcProfile?.type === 'UGC_FEATURED_CREATOR';

  return (
    <View style={styles.engagementView}>
      <Show
        when={isFeaturedCreator}
        fallback={
          <FastImage
            resizeMode="contain"
            source={require('@images/UGCFlow/normal-avtar.webp')}
            style={styles.badge}
          />
        }
      >
        <Show
          when={!!ugcProfile?.profilePhoto}
          fallback={
            <FastImage
              resizeMode="contain"
              source={require('@images/UGCFlow/featured-avtar.webp')}
              style={styles.creatorImageFrame}
            />
          }
        >
          <View style={styles.creatorImageWrapper}>
            <FastImage
              resizeMode="contain"
              source={require('@images/UGCFlow/fc-frame.webp')}
              style={styles.creatorImageFrame}
            />
            <FastImage
              resizeMode="cover"
              source={{ uri: ugcProfile?.profilePhoto ?? '' }}
              style={styles.creatorPhoto}
            />
          </View>
        </Show>
      </Show>
      <View style={styles.creatorInfoInside}>
        <View style={styles.metricCardView}>
          <View style={styles.metricCard}>
            <StyledText style={styles.countInfo} variant="h4">
              {totalMemes}
            </StyledText>
            <StyledText style={styles.countInfoText} variant="c1-m">
              Total memes
            </StyledText>
          </View>
          <View style={styles.sepratorView} />
          <View style={styles.metricCard}>
            <StyledText style={styles.countInfo} variant="h4">
              {rightSwipes}
            </StyledText>
            <StyledText style={styles.countInfoText} variant="c1-m">
              Laughs earned
            </StyledText>
          </View>
        </View>
      </View>
    </View>
  );
};

export default EngagementCard;
