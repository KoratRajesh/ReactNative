import { forwardRef, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import Bubble from '../Bubble';
import BubbleContent from '../BubbleContent';
import BubbleReaction from '../BubbleReaction';
import { Show, StyledText } from '@components';

import styles from './styles';

import type { NavigationProp, Props } from './types';
import FastImage from 'react-native-fast-image';

import { colors, dimensions } from '@foundation';

const UserSentMessage = forwardRef<View, Props>(
  ({ message, otherUserName, selfUserId, onRetry }, ref) => {
    const [isResending, setIsResending] = useState(false);

    const isSentBySelf = message.senderId === selfUserId;
    const givenDate = new Date(message.createdAt);

    let hour: string | number = givenDate.getHours();
    hour = hour < 10 ? `0${hour}` : hour == 12 ? 12 : hour % 12;

    let minute: string | number = givenDate.getMinutes();
    minute = minute < 10 ? `0${minute}` : minute;
    const time =
      `${hour}:${minute}` + (givenDate.getHours() >= 12 ? ' pm' : ' am');
    const hasReaction = message.reactions.length > 0;

    const navigation = useNavigation<NavigationProp>();

    const navigateToMediaScreen = () => {
      if (
        message.type === 'matchUserAction' &&
        message.meta.matchUserActions.compliments[0].complimentedOnAsset.url?.endsWith(
          '.mp4'
        )
      ) {
        navigation.navigate('MessageMedia', {
          media: {
            isDeleted: message.isDeleted,
            thumbnailUrl:
              message.meta.matchUserActions.compliments[0].complimentedOnAsset.url?.replace(
                '.mp4',
                '.jpg'
              ) as string,
            mediaId: message.messageId,
            type: 'video',
            url: message.meta.matchUserActions.compliments[0]
              .complimentedOnAsset.url as string,
          },
        });
      }
      if (typeof message.content !== 'string') {
        const messageContent = message.content[0];
        if (
          messageContent.type === 'image' ||
          messageContent.type === 'video'
        ) {
          navigation.navigate('MessageMedia', { media: messageContent });
        }
      }
    };

    const TIME_COLOR = '#a1b565';

    // const animation = Animated.loop(
    //   Animated.sequence([
    //     Animated.timing(opacity, {
    //       toValue: 1,
    //       duration: 500,
    //       useNativeDriver: true,
    //     }),
    //     Animated.timing(opacity, {
    //       toValue: 0,
    //       duration: 500,
    //       useNativeDriver: true,
    //     }),
    //   ])
    // );

    // const startAnimation = useCallback(() => {
    //   Animated.loop(
    //     Animated.sequence([
    //       Animated.timing(opacity, {
    //         toValue: 1,
    //         duration: 500,
    //         useNativeDriver: true,
    //       }),
    //       Animated.timing(opacity, {
    //         toValue: 0,
    //         duration: 500,
    //         useNativeDriver: true,
    //       }),
    //     ])
    //   ).start();
    // }, []);

    // useEffect(() => {
    //   startAnimation();
    // }, []);

    const onPressResend = async () => {
      setIsResending(true);

      await onRetry();
      setIsResending(false);
    };

    return (
      <Pressable ref={ref} onPress={navigateToMediaScreen}>
        <Bubble isSentBySelf={message.senderId === selfUserId}>
          <BubbleContent
            message={message}
            otherUserName={otherUserName}
            selfId={selfUserId}
          />
          <StyledText
            variant="c1-m"
            style={{
              color:
                message.senderId !== selfUserId
                  ? TIME_COLOR
                  : colors.philippineGray,
              marginTop: 4,
              alignSelf:
                message.senderId !== selfUserId ? 'flex-start' : 'flex-end',
            }}
          >
            {time}
          </StyledText>

          {message.type === 'clickableLink' ? (
            <View style={{ flex: 1, overflow: 'visible', gap: dimensions[2] }}>
              <View
                style={{
                  flex: 1,
                  height: 1,
                  marginVertical: 4,
                  backgroundColor:
                    selfUserId === message.senderId
                      ? colors.philippineGray
                      : colors.darkGreen,
                }}
              />
              <View
                style={{
                  justifyContent: 'center',
                  flexDirection: 'row',
                  gap: dimensions[1],
                  alignItems: 'center',
                }}
              >
                <FastImage
                  resizeMode="contain"
                  source={require('@images/chat-screen/linkIcon.webp')}
                  style={{
                    height: dimensions[3],
                    width: dimensions[3],
                  }}
                />
                <Pressable
                  onPress={() => {
                    navigation.navigate('WebView', {
                      url: message.meta.linkUrl,
                      successUrl: message.meta.successUrl,
                    });
                  }}
                >
                  <StyledText
                    style={{
                      color: colors.tfBlue,
                    }}
                  >
                    {message.meta.linkText}
                  </StyledText>
                </Pressable>
              </View>
            </View>
          ) : null}
        </Bubble>
        <Show
          when={
            message.showSeen ?? false ? message.sendStatus === 'sent' : false
          }
        >
          <View
            style={{
              gap: 4,
              flexDirection: 'row',
              justifyContent: 'flex-end',

              top: 4,
            }}
          >
            <FastImage
              source={require('@images/chat-screen/seen-icon.webp')}
              style={{
                height: 12,
                width: 12,

                top: 1,
              }}
            />
            <StyledText
              variant="c1-m"
              style={{
                alignSelf: 'flex-end',
                color: colors.onyxBlue,
              }}
            >
              Seen
            </StyledText>
          </View>
        </Show>
        <Show when={hasReaction}>
          <View
            style={[
              styles.reactionWrapper,
              isSentBySelf
                ? styles.selfReactionWrapper
                : styles.otherUserReactionWrapper,
            ]}
          >
            <BubbleReaction userSent={isSentBySelf} />
          </View>
        </Show>
        <Show when={message.sendStatus === 'failed' && !isResending}>
          <Pressable
            style={[
              styles.reactionWrapper,
              isSentBySelf
                ? styles.selfReactionWrapper
                : styles.otherUserReactionWrapper,
            ]}
            onPress={onPressResend}
          >
            <FastImage
              source={require('@images/chat-screen/retry-send.webp')}
              style={{
                height: 20,
                width: 20,
              }}
            />
          </Pressable>
        </Show>
        <Show when={isResending}>
          <Pressable
            style={[
              styles.reactionWrapper,
              isSentBySelf
                ? styles.selfReactionWrapper
                : styles.otherUserReactionWrapper,
            ]}
          >
            <ActivityIndicator />
          </Pressable>
        </Show>
        <Show when={message.sendStatus === 'autoResending'}>
          <Pressable
            style={[
              styles.reactionWrapper,
              isSentBySelf
                ? styles.selfReactionWrapper
                : styles.otherUserReactionWrapper,
            ]}
          >
            <ActivityIndicator />
          </Pressable>
        </Show>
      </Pressable>
    );
  }
);

export default UserSentMessage;
