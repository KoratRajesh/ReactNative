import { AnalyticsManager, EventEnum } from '@managers';
import {
  BaseButton,
  ForwardIcon,
  Show,
  StyledText,
  TextButton,
  UptrendIcon,
} from '@components';
import FastImage, { ImageStyle } from '@d11/react-native-fast-image';
import { Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import { useJoinCommunityMutation, useJoinedCommunitiesQuery } from '@hooks';

import { ChatListScreenNavigationProp } from '../../../../types';
import { Props } from './types';
import styles from './styles';
import { useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';

const getNthCircleStyle = (n: number): ImageStyle => {
  return {
    zIndex: n,
    transform: [{ translateX: -n * dimensions[2] }],
  };
};

const CommunityCard = ({ communityData }: Props) => {
  const navigation = useNavigation<ChatListScreenNavigationProp>();
  const { mutateAsync, isLoading } = useJoinCommunityMutation({
    onSuccess: () => {
      navigation.navigate('ChatMessages', {
        screen: 'CommunityChat',
        params: {
          chatroomId,
          chatroomIdentifier,
          openVerificationSheet: !hasJoined, // Now it's always a boolean
        },
      });
    },
  });
  const { data: joinedCommunities } = useJoinedCommunitiesQuery({});
  const { chatroomIdentifier, chatroomId } = communityData;
  const hasJoined = !!joinedCommunities?.[chatroomIdentifier]; // Ensures hasJoined is always a boolean
  const onPressJoin = async () => {
    if (!hasJoined) {
      await mutateAsync({ communityIdentifier: chatroomIdentifier });
      AnalyticsManager.logEvent({
        eventType: EventEnum.CommunityChat,
        eventName: 'Join Community',
        properties: {
          communityIdentifier: chatroomIdentifier,
          flow: 'Community Tab',
        },
      });
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.CommunityChat,
        eventName: 'View Community',
        properties: {
          communityIdentifier: chatroomIdentifier,
          flow: 'Community Tab',
        },
      });
      navigation.navigate('ChatMessages', {
        screen: 'CommunityChat',
        params: {
          chatroomId,
          chatroomIdentifier,
          openVerificationSheet: !hasJoined, // Now it's always a boolean
        },
      });
    }
  };

  const userPhotos = useMemo(() => {
    return communityData.userPhotos.map((photo, index) => {
      const avatarStyles = getNthCircleStyle(index);
      return (
        <FastImage
          key={photo}
          source={{ uri: photo }}
          style={[styles.avatar, avatarStyles]}
        />
      );
    });
  }, [communityData.userPhotos]);

  return (
    <Pressable
      style={styles.wrapper}
      onPress={() => {
        if (hasJoined) {
          onPressJoin();
        }
      }}
    >
      <FastImage
        resizeMode="cover"
        source={{ uri: communityData.mainImage }}
        style={styles.mainImage}
      />
      <View style={styles.bottomWrapper}>
        <View style={styles.bottomTextWrapper}>
          <StyledText variant="h3">{communityData.title}</StyledText>
          <StyledText style={styles.onyxText} variant="b2-m">
            {communityData.description}
          </StyledText>
        </View>
        <View style={styles.statsWrapper}>
          <View style={styles.avatarRow}>{userPhotos}</View>
          <Show when={communityData.activeCount.length > 0}>
            <View style={styles.memberStats}>
              <UptrendIcon color={colors.semantics.aquaGreen} strokeWidth={2} />
              <StyledText style={styles.memberText} variant="c1-m">
                {communityData.activeCount}
              </StyledText>
            </View>
          </Show>
        </View>
        {hasJoined ? (
          <View
            style={{
              gap: 12,
            }}
          >
            <View
              style={{
                width: '100%',
                backgroundColor: colors.divider.dividerWhiteDiv,
                height: 1,
              }}
            />

            <View
              style={{
                alignContent: 'center',
                alignItems: 'center',
                justifyContent: 'center',

                alignSelf: 'center',
              }}
            >
              <TextButton
                icon={<ForwardIcon color={colors.primary.yaleBlue} />}
                label="View group"
                onPress={onPressJoin}
              />
            </View>
          </View>
        ) : (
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
        )}
      </View>
      <Show when={!hasJoined}>
        <View style={styles.newTabWrapper}>
          <NewTab />
        </View>
      </Show>
    </Pressable>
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
