import FastImage, { ImageStyle } from 'react-native-fast-image';
import { BaseButton, Show, StyledText, UptrendIcon } from '@components';
import { colors, dimensions } from '@foundation';
import { useJoinCommunityMutation, useJoinedCommunitiesQuery } from '@hooks';

import { ChatListScreenNavigationProp } from '../../../../types';
import { Props } from './types';
import { View } from 'react-native';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';

const getNthCircleStyle = (n: number): ImageStyle => {
  return {
    zIndex: n,
    transform: [{ translateX: -n * dimensions[2] }],
  };
};

const CommunityCard = ({ communityData }: Props) => {
  const navigation = useNavigation<ChatListScreenNavigationProp>();
  const { mutateAsync, isLoading } = useJoinCommunityMutation({});
  const { data: joinedCommunities } = useJoinedCommunitiesQuery({});

  const onPressJoin = async () => {
    const { chatroomIdentifier, chatroomId } = communityData;
    const hasJoined = !!joinedCommunities?.[chatroomIdentifier]; // Ensures hasJoined is always a boolean

    if (!hasJoined) {
      await mutateAsync({ communityIdentifier: chatroomIdentifier });
    }

    navigation.navigate('ChatMessages', {
      screen: 'CommunityChat',
      params: {
        chatroomId,
        chatroomIdentifier,
        openVerificationSheet: !hasJoined, // Now it's always a boolean
      },
    });
  };

  return (
    <View style={styles.wrapper}>
      <View>
        <FastImage
          resizeMode="contain"
          source={{ uri: communityData.mainImage }}
          style={{ width: '100%', aspectRatio: 335 / 193 }}
        />
      </View>
      <View style={styles.bottomWrapper}>
        <View style={styles.bottomTextWrapper}>
          <StyledText variant="h3">{communityData.title}</StyledText>
          <StyledText style={styles.onyxText} variant="b2-m">
            {communityData.description}
          </StyledText>
        </View>
        <View style={styles.statsWrapper}>
          <View style={styles.avatarRow}>
            {communityData.userPhotos.map((photo, index) => {
              const avatarStyles = getNthCircleStyle(index);
              return (
                <FastImage
                  key={photo}
                  source={{ uri: photo }}
                  style={[styles.avatar, avatarStyles]}
                />
              );
            })}
          </View>
          <View style={styles.memberStats}>
            <UptrendIcon color={colors.semantics.aquaGreen} />
            <StyledText style={styles.memberText} variant="c1-m">
              {communityData.activeCount}
            </StyledText>
          </View>
        </View>
        <BaseButton
          isLoading={isLoading}
          label={
            isLoading
              ? 'Joining...'
              : joinedCommunities &&
                joinedCommunities[communityData.chatroomIdentifier]
              ? 'View group'
              : 'Join Now'
          }
          onPress={onPressJoin}
        />
      </View>
      <Show when={communityData.isNew}>
        <View style={styles.newTabWrapper}>
          <NewTab />
        </View>
      </Show>
    </View>
  );
};

export default CommunityCard;

const NewTab = () => {
  return (
    <View style={styles.newTab}>
      <StyledText style={styles.newText} variant="c1-m">
        NEW
      </StyledText>
    </View>
  );
};
