import { View, Pressable, Linking } from 'react-native';

import { Image } from 'expo-image';

import * as Contacts from 'expo-contacts';
import styles from './styles';
import { BottomSheetRef, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { useChatListQuery } from '@hooks';
import { useRecentShareListQuery } from '@hooks';
import { RefObject, useContext, useEffect, useState } from 'react';
import { MemeSheetContext } from '../../providers/ShareProvider';
type IProps = {
  contactSearchRef: RefObject<BottomSheetRef | null>;
};
const ShareContactsCard = ({ contactSearchRef }: IProps) => {
  const { setSelectedChatrooms } = useContext(MemeSheetContext);
  const { data } = useChatListQuery({
    chatListType: 'both',
    chatRoomType: 'both',
  });

  const [permissionStatus, setPermissionStatus] =
    useState<Contacts.PermissionStatus>();

  const { data: recentList } = useRecentShareListQuery({});

  const hasNoChats = data?.length == 0 && recentList?.length == 0;

  const getPermissionStatus = async () => {
    const { status } = await Contacts.getPermissionsAsync();
    setPermissionStatus(status);
  };

  useEffect(() => {
    getPermissionStatus();
  }, [permissionStatus]);

  let ctaText = '';

  switch (permissionStatus) {
    case Contacts.PermissionStatus.UNDETERMINED:
      ctaText = 'Allow access >';
      break;

    case Contacts.PermissionStatus.DENIED:
      ctaText = 'Open Settings >';
      break;
    case Contacts.PermissionStatus.GRANTED:
      ctaText = 'Share >';
      break;
  }

  const askForContactPermission = async () => {
    const { status } = await Contacts.requestPermissionsAsync();
    console.log(status);
    setPermissionStatus(status);
  };
  const onPressHandler = async () => {
    console.log({ permissionStatus });
    if (permissionStatus === 'granted') {
      contactSearchRef?.current?.present();
      setSelectedChatrooms([]);
    } else if (permissionStatus === 'denied') {
      await Linking.openSettings();
    } else {
      askForContactPermission();
    }
  };
  return (
    <Show
      fallback={
        <Pressable
          style={[
            styles.wrapper,
            {
              backgroundColor: colors.coolMint4,
              borderColor: colors.coolMint2,
              borderWidth: 1,
            },
          ]}
          onPress={onPressHandler}
        >
          <View style={styles.infoWrapper}>
            <View style={{ flex: 1 }}>
              <StyledText style={{ color: colors.black }} variant="h4">
                Share with your friends
              </StyledText>
              <StyledText
                style={{ color: colors.onyx, marginTop: dimensions[2] }}
                variant="b2-m"
              >
                Friends are waiting for memes, share laughs in one click.
              </StyledText>
            </View>
            <Image
              source={require(`@assets/images/share-modal/share-friends.png`)}
              style={styles.inviteImage}
            />
          </View>
          <StyledText style={{ color: colors.trexPurple }} variant="b1-m">
            {ctaText}
          </StyledText>
        </Pressable>
      }
      when={
        hasNoChats || permissionStatus !== Contacts.PermissionStatus.GRANTED
      }
    >
      <Pressable
        style={[styles.wrapper, styles.shadowProp]}
        onPress={onPressHandler}
      >
        <View style={styles.infoWrapper}>
          <View style={{ flex: 1 }}>
            <StyledText
              style={{ color: colors.black, marginBottom: dimensions[2] }}
              variant="h4"
            >
              Share with your friends
            </StyledText>
            <StyledText style={{ color: colors.onyx }} variant="b2-m">
              We need contacts access to share memes to your friends!
            </StyledText>
          </View>
          <Image
            contentFit={'contain'}
            source={require(`@assets/images/share-modal/invite-friends.png`)}
            style={styles.inviteImage}
          />
        </View>
        <StyledText style={{ color: colors.trexPurple }} variant="b1-m">
          {ctaText}
        </StyledText>
      </Pressable>
    </Show>
  );
};

export default ShareContactsCard;
