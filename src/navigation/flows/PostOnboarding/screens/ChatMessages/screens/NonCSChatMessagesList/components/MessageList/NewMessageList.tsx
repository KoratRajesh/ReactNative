// import { ActivityIndicator, View } from 'react-native';
// import { FlashList } from '@shopify/flash-list';

// import { Show } from '@components';
// import Message from '../Message';

// import { useChatMessagesQuery, useChatRoomDetailsQuery } from '@hooks';

// import styles from './styles';
// import { colors, gridSystem } from '@foundation';

// import type { Props } from './types';
// import { useDatabase } from '@providers';
// import { useCallback, useEffect, useRef, useState } from 'react';
// import { Q } from '@nozbe/watermelondb';
// import { Message as DBMessage } from '@db';

// import { Message as ChatMessage } from '@types';
// import { getIsOnSameDay } from '@utils';
// import { useUpdateLastReadTimeMutation } from '@hooks';
// import withObservables from '@nozbe/with-observables';

// const MESSAGE_BUBBLE_WIDTH = gridSystem.screenGrid.getWidthByColumns(4);

// const MessageList = ({
//   chatRoomId,
//   lastMessage,
//   otherUserName,
//   selfId,
//   avatarUrl,
// }: Props) => {
//   const { data, fetchNextPage, isFetching } = useChatMessagesQuery({
//     chatRoomId,
//     mediaPreviewWidth: MESSAGE_BUBBLE_WIDTH,
//   });
//   const messagesList = data?.pages.flat(1) ?? [];
//   const database = useDatabase();
//   return (
//     <EnhancedMessagesComponent chatRoomId={chatRoomId} database={database} />
//   );
// };

// const MessagesComponent = ({ messages, setOffset, chatRoomId }) => {
//   const { mutate } = useUpdateLastReadTimeMutation();
//   const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
//   const listRef = useRef<FlashList<ChatMessage> | null>(null);

//   const { data: chatroom } = useChatRoomDetailsQuery({
//     roomId: chatRoomId,
//   });

//   useEffect(()=>{
//     processMessages(messages);
//   },[messages]);

//   // useEffect(() => {
//   //   DeviceEventEmitter.addListener('sentMessage', (message: ChatMessage) => {
//   //     const newMessage = message as ChatMessage;
//   //     if (newMessage.type === 'dateStamp') return;
//   //     console.log('newMessage', newMessage);
//   //     const contains =
//   //       chatMessages.length === 0
//   //         ? false
//   //         : chatMessages[0].type === 'dateStamp'
//   //         ? false
//   //         : chatMessages[0].messageId === newMessage.messageId;
//   //     if (!contains) {
//   //       setChatMessages((prevMessages) => [newMessage, ...prevMessages]);
//   //       console.log('adding');
//   //     }
//   //   });
//   // }, []);
//   const processMessages = useCallback(
//     (messages: DBMessage[]) => {
//       const parsedMessages: ChatMessage[] = [];

//       let nextMessageTime = null;
//       for (let index = 0; index < messages.length; index++) {
//         const doc = messages[index];

//         const currentMessageTime = doc.createdAt;
//         const isOnSameDay = nextMessageTime
//           ? getIsOnSameDay(nextMessageTime, currentMessageTime)
//           : false;

//         /**
//          * This block appends an extra object representing day breaks in messages if the
//          * current message was the first to be sent on a new day.
//          *
//          * If the current message is "humor match card", it is the first message in the
//          * chatroom. The first exchanged message comes after this message. So, if a
//          * message exists after humor match card, the date of first message also needs to
//          * be displayed.
//          *
//          * The second check ensures that timestamp data is added only if current message
//          * is not last in the chatroom and the current and next message are sent on
//          * different days.
//          */

//         if (index !== 0 && !isOnSameDay && nextMessageTime) {
//           parsedMessages.push({
//             type: 'dateStamp',
//             time: nextMessageTime ?? 0,
//           });
//         }
//         nextMessageTime = currentMessageTime;

//         parsedMessages.push(JSON.parse(doc.chatMessage) as ChatMessage);
//         if (doc.type === 'matchCompatibility') {
//           parsedMessages.push({
//             type: 'dateStamp',
//             time: chatroom?.createdOn ?? 0,
//           });
//         }
//       }

//       // if (Platform.OS === 'android') {
//       //   if (UIManager.setLayoutAnimationEnabledExperimental) {
//       //     UIManager.setLayoutAnimationEnabledExperimental(true);
//       //   }
//       // }
//       // if (parsedMessages.length > 0)
//       //   listRef.current?.prepareForLayoutAnimationRender();
//       // LayoutAnimation.configureNext({
//       //   duration: 200,
//       //   create: {
//       //     type: LayoutAnimation.Types.easeInEaseOut,
//       //     property: 'opacity',
//       //   },
//       // });

//       setChatMessages(parsedMessages);
//     },
//     [chatroom?.createdOn]
//   );

//   /**
//    * TODO: Evaluate estimated item size. Current value is from list with 2
//    * messages
//    */
//   return (
//     <FlashList
//       ref={listRef}
//       inverted
//       contentContainerStyle={styles.list}
//       data={chatMessages}
//       estimatedItemSize={40}
//       getItemType={(item) => item.type}
//       initialScrollIndex={0}
//       showsVerticalScrollIndicator={false}
//       ListFooterComponent={() => {
//         const isLastMessageVisible = messagesList.length === 0 && !!lastMessage;

//         return (
//           <Show when={isFetching}>
//             <View>
//               <ActivityIndicator
//                 color={colors.vampireBlack}
//                 style={styles.spinnerWrapper}
//               />
//               <Show when={isLastMessageVisible}>
//                 <Message
//                   avatarUrl={avatarUrl}
//                   chatRoomId={chatRoomId}
//                   data={lastMessage!}
//                   isDeletedChatroom={chatroom?.isDeleted ?? false}
//                   otherUserName={otherUserName ?? ''}
//                   selfUserId={selfId}
//                 />
//               </Show>
//             </View>
//           </Show>
//         );
//       }}
//       keyExtractor={(item) => {
//         if (item.type === 'dateStamp') {
//           return item.time.toString();
//         } else {
//           if (item.messageId) {
//             return item.messageId;
//           } else {
//             return item.createdAt.toString();
//           }
//         }
//       }}
//       renderItem={({ item }) => {
//         return (
//           <Message
//             avatarUrl={avatarUrl}
//             chatRoomId={chatRoomId}
//             data={item}
//             otherUserName={otherUserName ?? ''}
//             selfUserId={selfId}
//             isDeletedChatroom={
//               (chatroom?.isClosed ||
//                 (chatroom?.invisibleToUserIds?.length ?? 0) > 0) ??
//               false
//             }
//           />
//         );
//       }}
//       onEndReached={fetchNextPage}
//     />
//   );
//   // Render messages
// };

// // Enhance your component to observe changes
// const EnhancedMessagesComponent = withObservables(
//   ['chatRoomId', 'database', 'chatRoomId'],
//   ({ chatRoomId, database }) => {
//     const [offset, setOffset] = useState(0);
//     const PAGE_SIZE = 20;
//     return {
//       messages: database.collections
//         .get('messages')
//         .query(
//           Q.where('chatroom_id', Q.eq(chatRoomId)),
//           Q.sortBy('created_at', Q.desc),
//           Q.skip(offset), // Skip the number of messages already fetched
//           Q.take(PAGE_SIZE) // Limit the number of messages fetched
//         )
//         .fetch(),
//       setOffset,
//     };
//   }
// )(MessagesComponent);

// export default MessageList;
