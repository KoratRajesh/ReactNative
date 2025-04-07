import * as Haptics from 'expo-haptics';

import { UserInfoStorageKeys, primitiveStorage } from '@storage';
import { useAuth, useShareShortcodeMutation } from '@hooks';

import Clipboard from '@react-native-clipboard/clipboard';
import FastImage from 'react-native-fast-image';
import PlatformSection from '../PlatformSection';
import type { Props } from './types';
import { ScrollView } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';
import { View } from 'react-native';
import styles from './styles';

const ShareImageSheetContent = ({
  data,
  // onContactsOpen,
  onSubmit,
}: // onSearchOpen,
Props) => {
  // useEffect(() => {
  //   AnalyticsManager.registerScreen('Share Image screen');
  // }, []);
  const { mutateAsync } = useShareShortcodeMutation({});
  const token = useAuth((auth) => auth.token);

  const onCopyPress = async () => {
    const { shareUrl } = await mutateAsync({
      platformId: 10,
      postId: data.insightId,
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
    <ScrollView showsVerticalScrollIndicator={false} style={styles.wrapper}>
      <View style={styles.headerTitleWrapper}>
        <FastImage
          resizeMode="contain"
          source={{ uri: data.shareUrl }}
          style={styles.image}
        />
      </View>
      <View style={styles.header}>
        <PlatformSection
          contentUrl={data.shareUrl}
          insightId={data.insightId}
          onCopyPress={onCopyPress}
          onPlatformPress={onSubmit}
        />
      </View>
      {/* <PeopleSectionGroup
        data={data}
        onContactsOpen={onContactsOpen}
        onSearchOpen={onSearchOpen}
        onSubmit={onSubmit}
      /> */}
    </ScrollView>
  );
};

export default ShareImageSheetContent;
