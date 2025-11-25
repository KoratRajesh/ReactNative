import { Pressable, View, ViewStyle, Linking, Dimensions } from 'react-native';
import { BaseButton, ScreenFrame, Show, StyledText } from '@components';

import styles from './styles';
import { Props } from './types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppAssets } from '@hooks';
import FastImage from '@d11/react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';
// import { ResizeMode, Video } from 'react-native-video';
import { useCallback } from 'react';
import { Media } from '@types';
import { CustomerSupportMessageList } from '@hooks/notificationCenter/useNotificationCenterQuery/types';
import CommunityBubble from '@navigation/flows/PostOnboarding/screens/ChatMessages/screens/CommunityChat/components/CommunityBubble/CommunityBubble';
import { MessagesPageHeader } from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';
import { AnalyticsManager, EventEnum } from '@managers';

const MAX_WIDTH = Dimensions.get('window').width - 40;

const CsAdminMessagesScreen = ({ navigation, route }: Props) => {
  const messageList = route.params.messageList;

  const { top } = useSafeAreaInsets();

  const { data: booUri } = useAppAssets({
    select: (data) => data.other['schmooze-boo-dp'],
  });

  const wrapperStyles: ViewStyle = { paddingTop: Math.max(48, top) };

  const navigateToPrevScreen = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const navigateToEmail = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.CustomerSupport,
      eventName: 'Email pressed in admin messages',
      properties: {
        flow: 'Onboarding',
      },
    });
    Linking.openURL('mailto:support@schmoozedating.com');
  };

  const onPressMedia = (item: CustomerSupportMessageList[number]) => {
    const media: Media<'image'> | Media<'video'> = {
      isDeleted: false,
      mediaId: '',
      url: item.url ?? '',
      type: item.content_type ?? 'image',
      thumbnailUrl: item.url ?? '',
    };
    navigation.navigate('ChatMessages', {
      screen: 'MessageMedia',
      params: { media: media },
    });
  };

  const renderItem = ({ item }) => (
    <CommunityBubble
      isVerified
      isSentBySelf={false}
      maxWidth={MAX_WIDTH}
      showDetails={false}
      type={item.type}
      userPhoto={''}
      username={''}
    >
      <Show when={item.type === 'media'}>
        <Pressable onPress={() => onPressMedia(item)}>
          <Show
            when={item.content_type === 'video'}
            fallback={
              <FastImage
                resizeMode="cover"
                source={{ uri: item.url }}
                style={styles.messageMedia}
              />
            }
          >
            <View style={{}}>
              {/* <Video
                muted
                paused
                resizeMode={ResizeMode.COVER}
                source={{ uri: item.url }}
                style={styles.messageMedia}
              /> */}
              {null}
              <View style={styles.playIconWrapper}>
                <FastImage
                  resizeMode="contain"
                  source={require('@images/invite-flow/play-large.webp')}
                  style={styles.playIcon}
                />
              </View>
            </View>
          </Show>
        </Pressable>
      </Show>
      <Show when={!!item.content}>
        <StyledText variant="b2-m">{item.content}</StyledText>
      </Show>
    </CommunityBubble>
  );

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.header}>
          <MessagesPageHeader
            avatarUrl={booUri ?? ''}
            name="Schmooze"
            onBackPress={navigateToPrevScreen}
          />
        </View>
        <View style={{ flex: 1 }}>
          <FastImage
            source={require('@images/common/doodle-black.webp')}
            style={styles.bgDoodle}
          />
          <FlatList
            contentContainerStyle={styles.flatlist}
            data={messageList}
            renderItem={renderItem}
          />
        </View>
        <Pressable style={styles.mailWrapper} onPress={navigateToEmail}>
          <StyledText style={styles.mailText}>
            If you need more help, please email us
          </StyledText>
          <View style={{ alignItems: 'center' }}>
            <BaseButton
              label="support@schmoozedating.com"
              size="sm"
              variant="outline"
              icon={
                <FastImage
                  source={require('@images/invite-crush/mail-invite.webp')}
                  style={styles.mailIcon}
                />
              }
              onPress={navigateToEmail}
            />
          </View>
        </Pressable>
      </View>
    </ScreenFrame>
  );
};

export default CsAdminMessagesScreen;
