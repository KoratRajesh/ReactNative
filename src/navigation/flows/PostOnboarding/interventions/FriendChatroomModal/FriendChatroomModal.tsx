import { BaseButton, Show, StyledText } from '@components';
import { Dimensions, Pressable, View } from 'react-native';

import FastImage from '@d11/react-native-fast-image';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '../../types';
import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';

type ChatroomInterventionData = {
  title: string;
  body1: string;
  body2: string;

  otherMeta?: {
    chatroomId?: string;
    otherUserId?: number;
    otherUserName?: string;
    otherUserUrl?: string;
  };
  matchCount: number;
  friendsCount: number;
  isMultiple: boolean;
  showModal: boolean;
  isMatch: boolean;
  multiplePhotos?: string[];
};
type NavProps = NativeStackScreenProps<PostOnboardingFlowStackParamList>;
const removeDups = (names) => {
  const unique = {};
  names.forEach((i) => {
    if (!unique[i]) {
      unique[i] = true;
    }
  });
  return Object.keys(unique);
};
type NavigationProp = NavProps['navigation'];
const FriendChatroomModal = ({
  data,
  onDismiss,
}: {
  data: ChatroomInterventionData;
  onDismiss: () => void;
}) => {
  const isMultiple = data.isMultiple;
  const hasBoth = data.friendsCount > 0 && data.matchCount > 0;
  const hasFriends = data.matchCount === 0;
  const hasMatches = data.friendsCount === 0;
  const photos = removeDups(data.multiplePhotos ?? []);

  const labelText = isMultiple
    ? hasBoth
      ? `${data.friendsCount + data.matchCount} new people.`
      : hasFriends
      ? `${data.friendsCount} new friends.`
      : `${data.matchCount} new people.`
    : `${data.otherMeta?.otherUserName}.`;

  const navigation = useNavigation<NavigationProp>();
  return (
    <Pressable
      style={{
        flex: 1,
        backgroundColor: colors.common.black + convertBase100ToHex(60),
      }}
      onPress={() => {
        onDismiss();
      }}
    >
      <View
        style={{
          width: Dimensions.get('screen').width - 40,
          borderRadius: 20,
          gap: 12,
          padding: 16,
          backgroundColor: colors.common.white,
          left: 20,
          bottom: 40,
          position: 'absolute',
          alignItems: 'center',
        }}
      >
        <View
          style={{
            marginTop: 12,
            flexDirection: 'row',
            left: isMultiple ? ((photos?.length ?? 0) <= 2 ? 8 : 16) : 0,
          }}
        >
          <FastImage
            style={styles.userImage}
            source={{
              uri:
                (!isMultiple ? data.otherMeta?.otherUserUrl : photos[0]) ??
                undefined,
            }}
          />
          {isMultiple ? (
            <FastImage
              style={[styles.userImage, { right: 16 }]}
              source={{
                uri: photos.length > 1 ? photos[1] : '',
              }}
            />
          ) : null}
          <Show when={data.friendsCount + data.matchCount > 2}>
            <View
              style={{
                borderRadius: 30,
                height: 60,
                width: 60,
                right: 32,
                borderColor: colors.common.white,
                borderWidth: 2.4,
                alignContent: 'center',
                justifyContent: 'center',
                backgroundColor: colors.others.blueL3,
              }}
            >
              <StyledText
                variant="b-ultra"
                style={{
                  color: colors.primary.yaleBlue,
                  alignSelf: 'center',
                }}
              >
                +{data.friendsCount + data.matchCount - 2}
              </StyledText>
            </View>
          </Show>
        </View>
        <StyledText
          variant="h3"
          style={{
            textAlign: 'center',
            marginTop: 12,
          }}
        >
          {data.title}
        </StyledText>
        <StyledText
          style={{
            textAlign: 'center',
          }}
        >
          <StyledText
            variant="b1-m"
            style={{
              color: colors.typography.onyx,

              //  textAlign: 'center',
            }}
          >
            {`${data.body1} `}
          </StyledText>
          <StyledText
            variant="b1-m"
            style={{
              color: colors.primary.yaleBlue,

              //  textAlign: 'center',
            }}
          >
            {labelText}
          </StyledText>
          <StyledText
            numberOfLines={2}
            variant="b1-m"
            style={{
              color: colors.typography.onyx,

              //  textAlign: 'center',
            }}
          >
            {` ${data.body2}`}
          </StyledText>
        </StyledText>
        <View
          style={{
            width: '100%',
            marginBottom: 8,
            marginTop: 12,
          }}
        >
          <BaseButton
            label="Start Chatting"
            size="lg"
            icon={
              <FastImage
                source={require('@images/common/chat-icon-white.webp')}
                style={{
                  height: 20,
                  width: 20,
                }}
              />
            }
            onPress={() => {
              onDismiss();
              if (!data.otherMeta?.chatroomId) return;
              if (!isMultiple) {
                navigation.navigate('ChatMessages', {
                  screen: 'NonCSChatMessagesList',
                  params: {
                    chatRoomId: data.otherMeta?.chatroomId ?? '',
                    lastMessage: null,
                  },
                });
              } else {
                if (isMultiple) {
                  navigation.navigate('Home', {
                    screen: 'ChatList',
                    params: {
                      tab: hasBoth || hasMatches ? 'Matches' : 'Friends',
                    },
                  });
                }
              }
            }}
          />
        </View>
        <Show when={!isMultiple}>
          <FastImage
            resizeMode="contain"
            source={require('@images/interventions/chat-intervention-frame.webp')}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 100,
            }}
          />
        </Show>
      </View>
    </Pressable>
  );
};

export default FriendChatroomModal;
