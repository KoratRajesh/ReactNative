import { ArrowIcon, BaseButton, BotIcon, BottomModal, BottomModalRef, Chip, CrossIcon, LockIcon, Show, StyledText } from "@components";
import { Dimensions, FlatList, Pressable, TouchableOpacity, View } from "react-native";
import { AskAiBottomSheetProps, ActionType, NewGenieViewProps, FooterViewProps, AiListHeaderProps, AskAiLanguageBottomSheetProps } from "./types";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { borderRadii, colors, dimensions } from "@foundation";
import MagicWand from "@components/oasis/Icon/MagicWand";
import FastImage from "@d11/react-native-fast-image";
import { BlurView } from "expo-blur";
import { AI_THINKING_LOTTIE, LOTTIE_URI } from "@navigation/flows/PostOnboarding/screens/Monetization/hooks/constants";
import AnimatedLottieView from 'lottie-react-native';
import { useFetchInitData, useUserDetailsQuery } from "@hooks";
import { useCreateGenieChatRoomMutation, useSendGenieMessageMutation } from "@hooks/genie";
import { getMessageModel } from "@utils/utility";
import { useGenieChatMessagesQuery } from "@hooks/genie/useGenieMessagesQuery";
import { BotType, GenieMessageModel } from "@api/v1/chat/send/types";
import firestore from '@react-native-firebase/firestore';
import { transformGenieMessage } from "@hooks/chatData/utils/transformRawMessage";
import { GenieMessageModelRaw } from "@api/v1/chat/send/types";
import { flushSync } from "react-dom";
import LottieView from "lottie-react-native";
import { RightAngleTriangle } from "@components/shapes/Triangle/Triangle";
const NewGenieView = ({ chatRoomId, lastMessage, selfId, selectedTab, otherUserData, avatarUrl, selectedMessage }: NewGenieViewProps) => {
    const askAiBottomSheetRef = useRef<BottomModalRef>(undefined);
    const askAiLanguageBottomSheetRef = useRef<BottomModalRef>(undefined);
    const [notRepliedToPreviousMesssage, setNotRepliedToPreviousMesssage] = useState(false);
    const [createdChatRoomId, setCreatedChatRoomId] = useState<string>('');
    const { data: aiMessages, hasNextPage, fetchNextPage, isFetching } = useGenieChatMessagesQuery({ chatRoomId: createdChatRoomId })
    const createChatRoomMutation = useCreateGenieChatRoomMutation();
    const [lastMessageDetails, setLastMessageDetails] = useState<GenieMessageModel | null>(null)
    const { mutate: sendGenieMessageMutation } = useSendGenieMessageMutation();
    const { data: _selectedLanguages = [] } = useUserDetailsQuery({
        select: (data) => data.languages,
    });

    const [selectedLanguages, setSelectedLanguages] = useState<string[]>(_selectedLanguages);
    useEffect(() => {
        if (selectedTab == 1 && !aiMessages?.pages?.flat()?.length) {
            askAiBottomSheetRef.current?.present()
        }

    }, [selectedTab, aiMessages])

    useEffect(() => {
        try {
            if (lastMessage && lastMessage.senderId != selfId && notRepliedToPreviousMesssage == false) {
                setNotRepliedToPreviousMesssage(true)
            }
        } catch (e) {
            //TODO send event to mixpanel
            console.log(e)
        }
    }, [lastMessage, notRepliedToPreviousMesssage, selfId])


    useEffect(() => {
        if (!createdChatRoomId) return;

        const getLastMessageDetails = async () => {
            try {
                const snapshot = await firestore()
                    .collection('genie-chatrooms')
                    .doc(createdChatRoomId)
                    .get();

                if (snapshot.exists()) {
                    const chatroomData = snapshot.data();
                    if (chatroomData?.last_message_details) {
                        const lastMessageRaw = chatroomData.last_message_details as GenieMessageModelRaw;
                        const lastMessageDetails = transformGenieMessage(lastMessageRaw);
                        setLastMessageDetails(lastMessageDetails);
                    }
                }
            } catch (error) {
                console.error('Error fetching last message details:', error);
            }
        }

        getLastMessageDetails();

        const chatroomRef = firestore().collection('genie-chatrooms').doc(createdChatRoomId);
        const unsubscribe = chatroomRef.onSnapshot((doc) => {
            if (!doc.exists()) return;

            const chatroomData = doc.data();
            if (!chatroomData) return;

            if (chatroomData?.last_message_details) {
                const lastMessageRaw = chatroomData.last_message_details as GenieMessageModelRaw;
                const lastMessageDetails = transformGenieMessage(lastMessageRaw);
                setLastMessageDetails(lastMessageDetails);
            }
        });

        return () => {
            unsubscribe();
        };
    }, [createdChatRoomId])
    const createGenieChatRoom = useCallback(async () => {
        try {
            const result = await createChatRoomMutation.mutateAsync({
                matchChatRoomId: chatRoomId
            });

            if (result?.chatroom_id) {
                flushSync(() => {
                    setCreatedChatRoomId(result.chatroom_id);
                });
                return result.chatroom_id;
            }
            return null;
        } catch (error) {
            console.error('Error creating genie chat room:', error);
            return null;
        }
    }, [chatRoomId, createChatRoomMutation]);

    const sendMessage = useCallback((type: ActionType) => {
        let message = ''
        let parentMessageId = ''
        switch (type) {
            case ActionType.START_CONVERSATION:
                message = 'Hey, can you suggest conversation starter ideas for ' + otherUserData?.firstName
                break;
            case ActionType.PERSONALIZE_TEXT:
                message = `Can you suggest a personalised text ideas ${otherUserData?.firstName} profile`
                break;
            case ActionType.EXPLAIN_MESSAGE:
                message = `I didn’t understand the selected message. Can you explain it in simple words?`
                parentMessageId = selectedMessage?.messageId || lastMessage?.messageId || ''
                break;
            case ActionType.REPLY_TO_MESSAGE:
                message = `Can you suggest a few ideas on how to reply to ${otherUserData?.firstName} recent text`
                parentMessageId = selectedMessage?.messageId || lastMessage?.messageId || ''
                break;
            default:
                break;
        }
        setTimeout(() => {
            const messageWithModel = getMessageModel(message, type as BotType, selfId || 0, parentMessageId, chatRoomId, createdChatRoomId)
            sendGenieMessageMutation({
                otherUserId: otherUserData?.userId || 0,
                message: messageWithModel,
                botType: type as BotType,
                chatRoomId: createdChatRoomId,
                messageId: messageWithModel.message_id,
                parentMessageId: parentMessageId,
                isRetry: false,
            })
        }, 500)
    }, [chatRoomId, createdChatRoomId, lastMessage?.messageId, otherUserData?.firstName, otherUserData?.userId, selectedMessage?.messageId, selfId, sendGenieMessageMutation])
    const onActionSelected = useCallback(async (type: ActionType) => {
        await createGenieChatRoom();
        askAiBottomSheetRef.current?.dismiss();
        sendMessage(type);

    }, [createGenieChatRoom, sendMessage])
    const keyExtractor = useCallback((item: GenieMessageModel) => {
        //todo revisit after api
        return item.messageId
    }, [])
    const renderOtherUserMessage = useCallback((item)=>{
        return null;
    },[])
    useEffect(()=>{
        createGenieChatRoom()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    },[])
    const renderItem = useCallback(({ item }) => {
        if (!item) return null
        const { content } = item;
        return <View style={{ width: "100%", alignItems: "center" }}>
            {item.sender == selfId && <View style={{ flex: 1, }} />}
            {item.sender == selfId ? <Pressable style={{ borderWidth: 1, borderColor: colors.divider.dividerBlueDiv, padding: dimensions[3], margin: dimensions[3], backgroundColor: colors.background.white, maxWidth: Dimensions.get('window').width * 0.8, alignSelf: "flex-end", borderRadius: borderRadii.sm }}>
                <View style={{ position: "absolute", top: 3, right: -dimensions[2.5] }}>
                    <RightAngleTriangle color={colors.background.white} size={dimensions[3]} />
                </View>
                {content?.messages?.map(({ text }: { text: string }) => <StyledText
                    key={text}
                    variant="b2-m">
                    {text}
                </StyledText>)}
            </Pressable>:renderOtherUserMessage(item)}
            {item.sender != selfId && <View style={{ flex: 1, }} />}
        </View>
    }, [renderOtherUserMessage, selfId])
    const onLangugageSave = useCallback(() => {
        console.log("onLangugageSave", selectedLanguages)
    }, [selectedLanguages])
    const onEndReached = useCallback(() => {
        if (hasNextPage && !isFetching) {
            fetchNextPage()
        }
    }, [fetchNextPage, hasNextPage, isFetching])
    console.log(">>aiMessages", aiMessages)
    return <View style={{ flex: 1 }}>
        <AiListHeader avatarUrl={avatarUrl} otherUserData={otherUserData} />
        <FlatList
            inverted
            data={aiMessages?.pages.flat() || []}
            keyExtractor={keyExtractor}
            keyboardShouldPersistTaps="handled"
            maxToRenderPerBatch={30}
            renderItem={renderItem}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={<Show
                fallback={<View />}
                when={
                    !!lastMessageDetails &&
                    lastMessageDetails?.sender == selfId
                }
            >
                <LottieView
                    autoPlay
                    renderMode="HARDWARE"
                    resizeMode="contain"
                    source={{ uri: AI_THINKING_LOTTIE }}
                    style={{ width: Dimensions.get('window').width * 0.5, height: 68 }}
                />
            </Show>}
            onEndReached={onEndReached}
        />

        <AskAiLanguageBottomSheet ref={askAiLanguageBottomSheetRef} selectedLanguages={selectedLanguages} onLanguageListChage={setSelectedLanguages} />
        <AskAiBottomSheet ref={askAiBottomSheetRef} disableOverlayPress={!aiMessages?.pages?.flat()?.length} notRepliedToPreviousMesssage={notRepliedToPreviousMesssage} onActionSelected={onActionSelected} onLangugageSave={onLangugageSave} />
        <FooterView bottomSheetRef={askAiBottomSheetRef} />
    </View>
};

export default NewGenieView;

const AiListHeader = React.memo(({ otherUserData, avatarUrl }: AiListHeaderProps) => {
    return <View style={{ width: "100%", marginTop: dimensions[2] }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center" }}>
            <FastImage source={{ uri: avatarUrl }} style={{ width: dimensions[5], height: dimensions[5], borderRadius: borderRadii.full }} />
            <View style={{ padding: dimensions[1], borderRadius: dimensions[4], marginLeft: dimensions[1] * -1, backgroundColor: colors.background.white }}>
                <BotIcon color={colors.primary.yaleBlue} size={dimensions[3]} />
            </View>
            {!!otherUserData?.firstName && <>
                <View style={{ width: dimensions[1] }} />
                <View style={{ paddingHorizontal: dimensions[2], paddingVertical: dimensions[0.5], overflow: "hidden", borderRadius: borderRadii.md }}>
                    <BlurView
                        intensity={20}
                        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: -1 }}
                        tint="dark"
                    />
                    <StyledText style={{ color: colors.typography.onyx }}>
                        For {otherUserData.firstName}
                    </StyledText>
                </View>
            </>}
        </View>
        <View style={{ paddingVertical: dimensions[2], flexDirection: "row", alignItems: "center", justifyContent: "center", marginTop: dimensions[3], backgroundColor: colors.primary.blueShadesBlue_10, marginHorizontal: dimensions[4], borderRadius: borderRadii.sm }}>
            <LockIcon color={colors.primary.yaleBlue} size={dimensions[3]} />
            <View style={{ width: dimensions[1] }} />
            <StyledText style={{ color: colors.typography.onyx }} variant="c1-m">
                This AI chatroom is visible only to you
            </StyledText>
        </View>
    </View>
})
const FooterView = React.memo(({ bottomSheetRef }: FooterViewProps) => {
    const onPress = useCallback(() => {
        bottomSheetRef?.current?.present()
    }, [bottomSheetRef])
    return <TouchableOpacity
        activeOpacity={0.8}
        hitSlop={dimensions[3]}
        style={{
            marginHorizontal: dimensions[4],

            padding: dimensions[4], backgroundColor: colors.background.white, borderRadius: borderRadii.md, borderWidth: 1, borderColor: colors.primary.yaleBlue, flexDirection: "row", alignItems: "center",
            justifyContent: "center",
        }}
        onPress={onPress}>
        <BotIcon color={colors.primary.yaleBlue} size={dimensions[4]} />
        <View style={{ width: dimensions[1] }} />
        <StyledText style={{ color: colors.primary.yaleBlue }} variant="h4">
            Ask Schmooze AI
        </StyledText>
    </TouchableOpacity>
})

const AskAiBottomSheet = React.memo(({ ref, userName, notRepliedToPreviousMesssage, onActionSelected, disableOverlayPress }: AskAiBottomSheetProps) => {
    const dismissModal = useCallback(() => {
        ref?.current?.dismiss()
    }, [ref])
    return <BottomModal ref={ref} disableOverlayPress={disableOverlayPress}>
        <View style={{ padding: dimensions[4], paddingTop: dimensions[52 / 4] }}>
            <AnimatedLottieView

                autoPlay
                loop
                cacheComposition={false}
                source={{ uri: LOTTIE_URI }}
                style={{ position: "absolute", top: -30, width: 60, height: 60, alignSelf: "center" }}
            />
            <StyledText variant="h4">
                How can I help you talk to {userName}?
            </StyledText>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: dimensions[4], width: "100%" }}>
                <TouchableOpacity
                    style={{ height: 118, flex: 1, borderRadius: borderRadii.md, borderWidth: 1, borderColor: colors.divider.dividerBlueDiv, padding: dimensions[4] }}
                    onPress={() => onActionSelected?.(ActionType.START_CONVERSATION)} >
                    <StyledText style={{ color: colors.primary.yaleBlue }} variant="b1-m">
                        Start a conversation
                    </StyledText>
                    <View style={{ flex: 1, alignItems: "space-between" }}>
                        <View style={{ flex: 1 }} />
                        <MagicWand showBackground fillColor={colors.background.white} strokeColor={colors.background.white} />
                    </View>
                </TouchableOpacity>
                <View style={{ width: dimensions[4] }} />
                <TouchableOpacity
                    style={{ height: 118, flex: 1, borderRadius: borderRadii.md, borderWidth: 1, borderColor: colors.divider.dividerBlueDiv, padding: dimensions[4] }}
                    onPress={() => onActionSelected?.(ActionType.PERSONALIZE_TEXT)} >
                    <StyledText style={{ color: colors.primary.yaleBlue }} variant="b1-m">
                        Personalize text for her
                    </StyledText>
                    <View style={{ flex: 1, alignItems: "space-between" }}>
                        <View style={{ flex: 1 }} />
                        <MagicWand showBackground fillColor={colors.background.white} strokeColor={colors.background.white} />
                    </View>
                </TouchableOpacity>
            </View>
            <View style={{ opacity: notRepliedToPreviousMesssage ? 1 : 0.3, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: dimensions[4], width: "100%", marginTop: dimensions[4] }}>
                <TouchableOpacity
                    disabled={!notRepliedToPreviousMesssage}
                    style={{ height: 118, flex: 1, borderRadius: borderRadii.md, borderWidth: 1, borderColor: colors.divider.dividerBlueDiv, padding: dimensions[4] }}
                    onPress={() => onActionSelected?.(ActionType.EXPLAIN_MESSAGE)} >
                    <StyledText style={{ color: colors.primary.yaleBlue }} variant="b1-m">
                        Explain her message
                    </StyledText>
                    <View style={{ flex: 1, alignItems: "space-between" }}>
                        <View style={{ flex: 1 }} />
                        <MagicWand showBackground fillColor={colors.background.white} strokeColor={colors.primary.yaleBlue} strokeColor={colors.background.white} />
                    </View>
                </TouchableOpacity>
                <View style={{ width: dimensions[4] }} />
                <TouchableOpacity
                    disabled={!notRepliedToPreviousMesssage}
                    style={{ height: 118, flex: 1, borderRadius: borderRadii.md, borderWidth: 1, borderColor: colors.divider.dividerBlueDiv, padding: dimensions[4] }}
                    onPress={() => onActionSelected?.(ActionType.REPLY_TO_MESSAGE)} >
                    <StyledText style={{ color: colors.primary.yaleBlue }} variant="b1-m">
                        Reply to her message
                    </StyledText>
                    <View style={{ flex: 1, alignItems: "space-between" }}>
                        <View style={{ flex: 1 }} />
                        <MagicWand showBackground fillColor={colors.background.white} strokeColor={colors.background.white} />
                    </View>
                </TouchableOpacity>
            </View>
        </View>
        {<TouchableOpacity
            style={{ flexDirection: "row", borderRadius: borderRadii.md, borderWidth: 1, borderColor: colors.primary.yaleBlue, paddingHorizontal: dimensions[2.5], paddingVertical: dimensions[2], margin: dimensions[4], alignItems: "center", justifyContent: "center", alignSelf: "center" }}
            onPress={dismissModal}>
            <CrossIcon color={colors.primary.yaleBlue} size={dimensions[4]} />
            <View style={{ width: dimensions[2] }} />
            <StyledText style={{ color: colors.primary.yaleBlue }} variant="b1-m">
                Close
            </StyledText>
        </TouchableOpacity>}
    </BottomModal>
})

const AskAiLanguageBottomSheet = React.memo(({ ref, onLanguageListChage, selectedLanguages, onLangugageSave }: AskAiLanguageBottomSheetProps) => {
    const { data: frequentlySelectedLanguages = [] } = useFetchInitData({
        select: (data) => data.frequentlySelectedLanguages,
    });
    return <BottomModal ref={ref}>
        <View style={{ paddingHorizontal: dimensions[4], paddingTop: dimensions[52 / 4], paddingBottom: dimensions[25] }}>
            <AnimatedLottieView

                autoPlay
                loop
                cacheComposition={false}
                source={{ uri: LOTTIE_URI }}
                style={{ position: "absolute", top: -30, width: 60, height: 60, alignSelf: "center" }}
            />
            <View style={{ flexDirection: "row", alignItems: "center" }}>
                <FastImage source={require("@assets/images/user-profile-edit-screen/language.webp")} style={{ width: dimensions[4], height: dimensions[4], marginRight: dimensions[2] }} />
                <StyledText style={{ color: colors.primary.yaleBlue }} variant="h4">
                    Which languages do you talk in?
                </StyledText>
            </View>
            <View style={{ marginTop: dimensions[4], flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
                {frequentlySelectedLanguages.map((language) => {
                    const isSelected = selectedLanguages?.includes(language);
                    return <Chip
                        key={language}
                        isSelected={isSelected || false}
                        label={language}
                        onPress={() => {
                            const newSelectedLanguages = selectedLanguages?.includes(language) ? selectedLanguages.filter((lang) => lang != language) : [...(selectedLanguages || []), language];
                            onLanguageListChage?.(newSelectedLanguages);
                        }}
                    />
                })}
            </View>
        </View>
        <View style={{
            alignSelf: 'center',
            bottom: dimensions[8],
            position: 'absolute',
            left: dimensions[4],
            right: dimensions[4]
        }}>
            <BaseButton
                icon={<ArrowIcon color={colors.background.white} size={dimensions[4]} />}
                iconPosition="right"
                isDisabled={false}
                isLoading={false}
                label="Save language"
                onPress={onLangugageSave}
            />
        </View>
    </BottomModal>
})

