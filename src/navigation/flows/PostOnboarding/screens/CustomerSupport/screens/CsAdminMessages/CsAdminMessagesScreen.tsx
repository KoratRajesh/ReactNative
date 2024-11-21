import { Pressable, View, ViewStyle, Linking } from 'react-native';
import { BaseButton, ScreenFrame, Show, StyledText } from '@components';

import styles from './styles';
import { Props } from './types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MessagesPageHeader } from '../../../ChatMessages/components';
import { useAppAssets } from '@hooks';
import FastImage from 'react-native-fast-image';
import CommunityBubble from '../../../ChatMessages/screens/CommunityChat/components/CommunityBubble/CommunityBubble';
import { FlatList } from 'react-native-gesture-handler';
import { colors } from '@foundation';
import { ResizeMode, Video } from 'expo-av';

const CsAdminMessagesScreen = ({ navigation, route }: Props) => {
  const messageList = route.params.messageList;

  const { top } = useSafeAreaInsets();

  const { data: booUri } = useAppAssets({
    select: (data) => data.other['support-logo'],
  });

  const wrapperStyles: ViewStyle = { paddingTop: Math.max(48, top) };

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const navigateToEmail = () => {
    Linking.openURL('mailto:support@schmoozedating.com');
  };

  const renderItem = ({ item }) => (
    <CommunityBubble
      isVerified
      isSentBySelf={false}
      showDetails={false}
      type={item.type}
      userPhoto={''}
      username={''}
    >
      <Show when={item.type === 'media'}>
        <Show
          when={item.contentType === 'video'}
          fallback={
            <FastImage
              resizeMode="cover"
              source={{ uri: item.mediaUri }}
              style={styles.messageMedia}
            />
          }
        >
          <View style={{ backgroundColor: colors.red }}>
            <Video
              isMuted
              resizeMode={ResizeMode.COVER}
              shouldPlay={false}
              source={{ uri: item.mediaUri }}
              style={styles.messageMedia}
            />
            <View style={styles.playIconWrapper}>
              <FastImage
                resizeMode="contain"
                source={require('@images/invite-flow/play-large.webp')}
                style={styles.playIcon}
              />
            </View>
          </View>
        </Show>
      </Show>
      <Show when={!!item.content}>
        <StyledText>{item.content}</StyledText>
      </Show>
    </CommunityBubble>
  );

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={{ backgroundColor: colors.background.arcticBlue }}>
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
        </Pressable>
      </View>
    </ScreenFrame>
  );
};

export default CsAdminMessagesScreen;
