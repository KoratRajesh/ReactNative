import { View, Pressable } from 'react-native';
import { StyledText, BaseButton } from '@components';
import {
  useChatListQuery,
  useFetchInitData,
  useUserDetailsQuery,
} from '@hooks';
import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import FastImage from 'react-native-fast-image';

const MS_IN_HOUR = 3600000;
const MS_IN_TWO_DAYS = 2 * 24 * MS_IN_HOUR;

const ChatInterventionContent = ({
  closeModal,
  routeToChatroom,
}: {
  closeModal: () => void;
  routeToChatroom: (chatroomId: string) => void;
}) => {
  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
    notifyOnChangeProps: ['data'],
  });
  const { data } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'empty',
  });

  const chatroom = data?.filter(
    (chatroom) => chatroom.chatRoomId === config?.schmoozedYouChatroomId
  )[0];
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });
  const otherUser = chatroom?.userList.filter(
    (user) => user.userId !== userId
  )[0];

  const msLeft = (chatroom?.createdOn ?? 0) + MS_IN_TWO_DAYS - Date.now();

  const hoursLeft = Math.round(msLeft / MS_IN_HOUR);

  return (
    <Pressable
      style={{
        height: '100%',
        width: '100%',
        padding: dimensions[5],
        alignContent: 'center',
        alignItems: 'center',

        backgroundColor:
          colors._newColors.common.black + convertBase100ToHex(80),
      }}
      onPress={closeModal}
    >
      <View
        style={{
          backgroundColor: colors._newColors.common.white,
          borderRadius: borderRadii['sm'],
          position: 'absolute',
          bottom: 50,
          padding: dimensions[5],
          alignItems: 'center',
          width: '100%',
          gap: dimensions[4],
        }}
      >
        <FastImage
          source={{ uri: otherUser?.profilePicUrl }}
          style={{
            height: 124,
            width: 124,
            borderRadius: 62,
          }}
        />
        <View
          style={{
            position: 'absolute',
            top: 100 + 20,
            backgroundColor: colors._newColors.others.paleBlue,
            flexDirection: 'row',
            paddingVertical: dimensions[1],
            paddingHorizontal: dimensions[2],
            borderRadius: 20,
            gap: dimensions[1],
          }}
        >
          <FastImage
            source={require('@images/interventions/alarm-clock.webp')}
            style={{
              height: dimensions[4],
              width: dimensions[4],
            }}
          />
          <StyledText
            variant="b2-m"
            style={{
              color: colors._newColors.primary.yaleBlue,
            }}
          >
            {hoursLeft} hrs left
          </StyledText>
        </View>
        <StyledText variant="h4">
          Why wait to DM {otherUser?.firstName}?
        </StyledText>
        <StyledText
          variant="b2-m"
          style={{
            textAlign: 'center',
            color: colors._newColors.typography.onyx,
          }}
        >
          Some of the best conversations don’t wait. Send a message now and let
          the sparks fly :)
        </StyledText>
        <View
          style={{
            width: '100%',
          }}
        >
          <BaseButton
            label="Chat"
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
              routeToChatroom(chatroom?.chatRoomId ?? '');
            }}
          />
        </View>
      </View>
    </Pressable>
  );
};

export default ChatInterventionContent;
