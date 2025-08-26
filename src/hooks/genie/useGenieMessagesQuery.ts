import { useSignInStatus, useUserDetailsQuery } from "@hooks";
import { InfiniteData, useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { Message, MessageRaw, UserSentMessage } from "@types";
import { Logger, QueryKeyGenerator } from "@utils";
import {useEffect, useRef} from 'react'
import { createSingleReadQuery } from "./createSingleReadQuery";
import Constants from "expo-constants";
import { deleteMessageFromPages, transformRawMessage, updateMessageInPages } from "@hooks/chatData/utils";
import firestore from '@react-native-firebase/firestore';
const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount || 3;
const MESSAGES_BATCH_SIZE: number =
  Constants.expoConfig?.extra?.chatMessagesBatchSize || 20;
export const useGenieChatMessagesQuery = ({ chatRoomId }: {chatRoomId:string}) => {
    const queryClient = useQueryClient();
    const messagesRef = useRef<Set<string>>(new Set<string>());
    const { isSignedIn } = useSignInStatus();
    const { data: userData } = useUserDetailsQuery();
    const chatMessagesQuery = useInfiniteQuery({
      queryKey: QueryKeyGenerator.GenieChatMessages(chatRoomId),
      queryFn: async ({ pageParam }) => {
        const beforeMessage = pageParam as UserSentMessage | undefined;
        const firestoreQuery = createSingleReadQuery({
          beforeMessage,
          chatRoomId,
          requestedListSize: MESSAGES_BATCH_SIZE,
          userId: userData?.userId?.toString() || '',
        });
  
        const snapshot = await firestoreQuery.get();
  
        const parsedMessages: Message[] = [];
        if (snapshot.metadata.fromCache) {
          throw Error('getting from cache');
        }
        for (let index = 0; index < snapshot.docs.length; index++) {
          const doc = snapshot.docs[index];
          const messageRaw = doc.data() as MessageRaw;
          const parsedMessage = transformRawMessage({
            rawMessage: messageRaw,
          });
          if (parsedMessage) {
            parsedMessages.push(parsedMessage);
            messagesRef.current.add(parsedMessage.messageId);
          }
        }
        return parsedMessages ?? [];
      },
      staleTime: 0,
  
      enabled: isSignedIn && !!chatRoomId,
      refetchOnWindowFocus: false,
      retry: REQUEST_RETRY_COUNT,
  
      getNextPageParam: (lastBatch: Message[]) => {
        if (!lastBatch) return;
        if (lastBatch.length > 0) {
          const firstMessage = lastBatch[lastBatch.length - 1];
          return firstMessage;
        }
      },
  
      onError: (error) => {
        console.log(error);
        Logger.error({
          error: new Error(
            `Failed to fetch chat room messages for ${chatRoomId}`
          ),
        });
      },
    });
  
    useEffect(() => {
        if (isSignedIn) {
          const query = firestore()
            .collection('genie-chatrooms')
            .doc(chatRoomId)
            .collection('chats')
            .where('user_id', '==', userData?.userId);
          const unsubscribe = query.onSnapshot(async (snapshot) => {
            const queryKey = QueryKeyGenerator.GenieChatMessages(
              chatRoomId
            );
            const currentQueryData =
              queryClient.getQueryData<InfiniteData<Message[]>>(queryKey);
            if (!currentQueryData) {
              return;
            }
    
            let updatedPages = currentQueryData.pages;
           
            if(snapshot.docChanges().length > 0){
                for (const changedSnapshot of snapshot.docChanges()) {
                    const messageUpdateRaw = changedSnapshot.doc.data();
                    const messageUpdate = transformRawMessage({
                        rawMessage: messageUpdateRaw,
                      });
                      if(messageUpdate){
                        const latestMessage = updatedPages[0][0];
                        if (
                            messageUpdate.isDeleted ||
                            changedSnapshot.type === 'removed'
                          ) {
                            const { pages: updatedPagesList } = deleteMessageFromPages(
                              messageUpdate.messageId,
                              updatedPages
                            );
                            updatedPages = updatedPagesList;
                          } else if (
                            latestMessage &&
                            latestMessage.type !== 'dateStamp' &&
                            changedSnapshot.type === 'added'
                          ){
                            updatedPages = updateMessageInPages(
                                messageUpdate,
                                updatedPages
                              );
                          }
                      }
                }
            }
            queryClient.setQueryData(queryKey, {
              ...currentQueryData,
              pages: updatedPages,
            });
          });
    
          return () => {
            unsubscribe();
          };
        }
      }, [chatRoomId, isSignedIn, queryClient, userData?.userId]);
  
    return chatMessagesQuery;
  };