import { FlatList, View } from 'react-native';
import { ScreenFrame, Show } from '@components';
import { colors, dimensions } from '@foundation';
import { convertBase100ToHex, getIsOnSameDay } from '@utils';
import { useCallback, useEffect } from 'react';
import { useCommunityMessagesQuery, useUserDetailsQuery } from '@hooks';

import { CompositeScreenProps } from '@react-navigation/native';
import InputBox from '../InputBox';
import { InternalChatMessagesScreenStackParamList } from '../../../../types';
import { KeyboardAdjustableFrame } from '../../../../components';
import { Message } from '@types';
import { MessageView } from '../../../NonCSChatMessagesList/components';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { VerificationContainer } from './components';
import firestore from '@react-native-firebase/firestore';

const ChatInterface = ({
  navigation,
  chatroomId,
  chatroomIdentifier,
}: {
  navigation: CompositeScreenProps<
    NativeStackScreenProps<
      InternalChatMessagesScreenStackParamList,
      'CommunityChat'
    >,
    NativeStackScreenProps<PostOnboardingFlowStackParamList>
  >['navigation'];
  chatroomId: string;
  chatroomIdentifier: string;
}) => {
  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => ({
      verificationState: data.verificationState,
      userId: data.userId,
    }),
  });

  const updateLastReadTime = useCallback(async () => {
    const doc = firestore()
      .collection('user-profiles')
      .doc(`${userDetails?.userId ?? 0}`);
    const query = await doc.get();
    const data = query.data();
    if (!data) return;
    data['communities_joined'][chatroomIdentifier]['last_read_time'] =
      Date.now();

    doc.set(
      {
        communities_joined: data['communities_joined'],
      },
      { merge: true }
    );
  }, [chatroomIdentifier, userDetails?.userId]);

  const { data, isFetching, hasNextPage, fetchNextPage } =
    useCommunityMessagesQuery({ chatroomId });

  const messages = data ? data.pages.flat(1) : [];

  useEffect(() => {
    updateLastReadTime();
  }, [updateLastReadTime, data]);

  const onPressVerification = () => {
    navigation.navigate('ProfileVerification', {
      screen: 'PoseVerificationInstructions',
    });
  };

  const userId = userDetails?.userId ?? 0;
  const isclosetobottom = ({
    layoutmeasurement,
    contentoffset,
    contentsize,
  }) => {
    const paddingtobottom = 180; //distance from the bottom you want it to trigger.

    return (
      layoutmeasurement.height + contentoffset.y >=
      contentsize.height - paddingtobottom
    );
  };
  // const [highlightIndex, setHighlightIndex] = useState(-1);
  const highlightIndex = -1;
  const renderItem = ({ item, index }: { item: Message; index: number }) => {
    const isDateStamp = item.type === 'dateStamp';
    const isNewDay =
      (index < messages.length &&
        !isDateStamp &&
        !getIsOnSameDay(item.createdAt, messages[index + 1]?.createdAt ?? 0)) ||
      item.type === 'matchCompatibility';
    const messageWrapperStyle = {
      width: '100%',
      backgroundColor:
        index === highlightIndex
          ? colors.common.black + convertBase100ToHex(16)
          : colors.common.transparent,
      paddingLeft: ![
        'askAQuestion',
        'matchCompatibility',
        'dateStamp',
        'bffMatch',
      ].includes(item.type)
        ? item.senderId != userId
          ? 12
          : 0
        : 0,
      paddingRight: ![
        'askAQuestion',
        'matchCompatibility',
        'dateStamp',
        'bffMatch',
      ].includes(item.type)
        ? item.senderId === userId
          ? 12
          : 0
        : 0,
      gap: 12,
      marginTop: 12,
    };

    if (isNewDay) {
      <View style={messageWrapperStyle}>
        <MessageView
          avatarUrl={''}
          chatRoomId={chatroomId}
          isDeletedChatroom={false}
          otherUserName={''}
          selfUserId={userId}
          data={{
            type: 'dateStamp',
            time: item?.createdAt ?? 0,
          }}
          onClickAppAction={() => {}}
          onPressReply={() => {}}
          onRetry={async () => {}}
        />
        <MessageView
          isCommunityChat
          avatarUrl=""
          chatRoomId={chatroomId}
          data={item}
          isDeletedChatroom={false}
          otherUserName=""
          selfUserId={userId}
          onClickAppAction={() => {}}
          onPressReply={() => {}}
          onRetry={async () => {}}
        />
      </View>;
    }

    return (
      <View style={messageWrapperStyle}>
        <MessageView
          isCommunityChat
          avatarUrl=""
          chatRoomId={chatroomId}
          data={item}
          isDeletedChatroom={false}
          otherUserName=""
          selfUserId={userId}
          onClickAppAction={() => {}}
          onPressReply={() => {}}
          onRetry={() => {}}
        />
      </View>
    );
  };
  return (
    <ScreenFrame>
      <View
        style={{
          flex: 1,
        }}
      >
        <KeyboardAdjustableFrame>
          {messages.length > 0 ? (
            <FlatList
              inverted
              data={messages}
              renderItem={renderItem}
              contentContainerStyle={{
                flexGrow: 1,
                justifyContent: 'flex-end',
                paddingBottom: 0,
                paddingTop: dimensions[3],
              }}
              onScroll={(event) => {
                if (
                  isclosetobottom({
                    contentoffset: event.nativeEvent.contentOffset,
                    contentsize: event.nativeEvent.contentSize,
                    layoutmeasurement: event.nativeEvent.layoutMeasurement,
                  })
                ) {
                  if (!isFetching && hasNextPage) {
                    fetchNextPage();
                  }
                }
              }}
            />
          ) : null}
          <Show
            when={userDetails?.verificationState === 'VERIFIED'}
            fallback={
              <VerificationContainer
                onPressVerification={onPressVerification}
              />
            }
          >
            <InputBox chatRoomId={chatroomId} navigation={navigation} />
          </Show>
        </KeyboardAdjustableFrame>
      </View>
    </ScreenFrame>
  );
};

export default ChatInterface;
