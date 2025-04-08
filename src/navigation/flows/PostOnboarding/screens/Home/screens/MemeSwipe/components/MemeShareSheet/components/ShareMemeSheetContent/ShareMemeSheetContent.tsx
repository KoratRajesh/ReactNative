import { ScrollView, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import PeopleSectionGroup from '../PeopleSectionGroup';
import PlatformSection from '../PlatformSection';
import styles from './styles';
import * as Haptics from 'expo-haptics';
import type { Props } from './types';
import { useEffect } from 'react';
import { AnalyticsManager } from '@managers';
import Clipboard from '@react-native-clipboard/clipboard';
import Toast from 'react-native-toast-message';
import { useAuth, useShareShortcodeMutation } from '@hooks';
import { primitiveStorage, UserInfoStorageKeys } from '@storage';
import AddMemeToMyProfileView from '../../../AddMemeToMyProfile';
const ShareMemeSheetContent = ({
  data,
  onContactsOpen,
  onSubmit,
  onSearchOpen,
  onPreAddToMyProfile,
  onPressInfo,
}: Props) => {
  useEffect(() => {
    AnalyticsManager.registerScreen('Share meme screen');
  }, []);
  const { mutateAsync } = useShareShortcodeMutation({});
  const token = useAuth((auth) => auth.token);

  const onCopyPress = async () => {
    const { shareUrl } = await mutateAsync({
      platformId: 10,
      postId: data.id,
      inviteUrl:
        primitiveStorage.getString(UserInfoStorageKeys.MemeShareUrl) ?? '',
      authToken: token ?? '',
      flow: 'post',
    });
    Clipboard.setString(shareUrl);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Toast.show({
      type: 'successToast',
      text1: 'Link copied to clipboard',
      text2: 'You can now share it with your friends!',
    });
  };

  return (
    <ScrollView style={styles.wrapper}>
      <View style={styles.wrapper}>
        <View style={styles.addToProfile}>
          <AddMemeToMyProfileView
            from="share"
            imageUrl={data?.shareThumbnailUrl ?? ''}
            onPreAddToMyProfile={onPreAddToMyProfile}
            onPressInfo={onPressInfo}
          />
        </View>
        <View style={styles.headerTitleWrapper}>
          <FastImage
            resizeMode="contain"
            source={{ uri: data.shareThumbnailUrl }}
            style={styles.image}
          />
          {/* <StyledText style={styles.headerTitle} variant="h4">
            Share meme
          </StyledText>
          <View
            style={{
              flex: 1,
            }}
          />
          <Pressable
            onPress={async () => {
              const { shareUrl } = await mutateAsync({
                platformId: 10,
                postId: data.id,
                inviteUrl:
                  primitiveStorage.getString(
                    UserInfoStorageKeys.MemeShareUrl
                  ) ?? '',
                authToken: token ?? '',
                flow: 'post',
              });
              Clipboard.setString(shareUrl);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              Toast.show({
                type: 'successToast',
                text1: 'Link copied to clipboard',
                text2: 'You can now share it with your friends!',
              });
            }}
          >
            <FastImage
              source={require('@assets/images/meme-swipe-screen/clipboard-icon.webp')}
              style={{
                height: dimensions[7],
                width: dimensions[7],
                right: 12,
              }}
            />
          </Pressable> */}
        </View>

        <View style={styles.header}>
          <PlatformSection
            contentId={data.id}
            contentType={data.type}
            contentUrl={data.shareUrl}
            flow={data.flow}
            screen={`${data.screen}`}
            onCopyPress={onCopyPress}
            onPlatformPress={onSubmit}
          />
        </View>
        <PeopleSectionGroup
          data={data}
          onContactsOpen={onContactsOpen}
          onSearchOpen={onSearchOpen}
          onSubmit={onSubmit}
        />
      </View>
    </ScrollView>
  );
};

export default ShareMemeSheetContent;
