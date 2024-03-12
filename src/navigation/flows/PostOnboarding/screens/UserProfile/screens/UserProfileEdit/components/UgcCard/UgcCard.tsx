import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { BaseButton, GradientText, Show, StyledText } from '@components';
import { useFetchUgcProfile } from '@hooks';

import styles from './styles';
import type { CardProps, FeaturedCreatorCardProps, Props } from './types';

const UgcCard = ({ navigateToUgc }: Props) => {
  const { data: ugcUser } = useFetchUgcProfile({
    select: (data) => data.ugcUser,
  });
  const uri = ugcUser?.badgeUrl ?? '';

  return (
    <View style={styles.wrapper}>
      <Show
        when={ugcUser?.type !== 'UGC_FEATURED_CREATOR'}
        fallback={
          <FeaturedCreatorCard
            hasHandle={!ugcUser?.handleName}
            uri={uri}
            onSubmit={navigateToUgc}
          />
        }
      >
        <NormieCreatorCard uri={uri} onSubmit={navigateToUgc} />
      </Show>
    </View>
  );
};

export default UgcCard;

const NormieCreatorCard = ({ uri, onSubmit }: CardProps) => {
  return (
    <>
      <View style={styles.innerWrapper}>
        <FastImage
          resizeMode="contain"
          source={{ uri }}
          style={styles.normieImage}
        />
        <View style={{ gap: 4, flex: 1 }}>
          <StyledText variant="h4">Are you a meme lord?</StyledText>
          <StyledText variant="b2-m">
            Upload the funniest memes and show off your sense of humor to your
            matches
          </StyledText>
        </View>
      </View>
      <BaseButton label="Add memes" size="sm" onPress={onSubmit} />
    </>
  );
};

const FeaturedCreatorCard = ({
  uri,
  hasHandle,
  onSubmit,
}: FeaturedCreatorCardProps) => {
  const buttonLabel = hasHandle ? 'Add memes' : 'Create your handle';
  return (
    <>
      <View style={styles.titleView}>
        <FastImage
          style={[styles.leaves, { transform: [{ scaleX: -1 }] }]}
          source={{
            uri: 'https://res.cloudinary.com/schmooze/image/upload/v1707744695/app-assets/leaves_fyfxxs.webp',
          }}
        />
        <GradientText variant="h4">Featured Creator</GradientText>
        <FastImage
          style={styles.leaves}
          source={{
            uri: 'https://res.cloudinary.com/schmooze/image/upload/v1707744695/app-assets/leaves_fyfxxs.webp',
          }}
        />
      </View>

      <View style={styles.innerWrapper}>
        <FastImage
          resizeMode="contain"
          source={{ uri: uri }}
          style={styles.creatorImage}
        />
        <View style={{ flex: 1 }}>
          <StyledText variant="b2-m">
            Welcome to Schmooze’s creator program! Upload the funniest memes and
            show off your sense of humor to your matches
          </StyledText>
        </View>
      </View>
      <BaseButton label={buttonLabel} size="sm" onPress={onSubmit} />
    </>
  );
};
