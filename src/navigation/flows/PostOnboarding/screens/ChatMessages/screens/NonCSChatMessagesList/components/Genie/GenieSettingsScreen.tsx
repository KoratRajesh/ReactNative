import { BackWithShaftIcon, BottomSheet, CenterModal, Chip, DeleteIcon, FeedbackIcon, LockIcon, OutlinedText, ScreenFrame, StyledText, TopNavIconButton } from "@components";
import { borderRadii, colors, dimensions } from "@foundation";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AnimatedLottieView from "lottie-react-native";
import { LOTTIE_URI } from "@navigation/flows/PostOnboarding/screens/Monetization/hooks/constants";
import FastImage from "@d11/react-native-fast-image";
import { useCreateGenieChatRoomMutation, useFetchInitData, useUserDetailsQuery } from "@hooks";
import { ConfirmationModal } from "@navigation/flows/Onboarding/components";
import { PIAccuracyFeedbackSheet } from "@navigation/flows/PostOnboarding/screens/MemePersonalityInsights/components";
import { clearSessionId } from "@hooks/genie/createSingleReadQuery";
import { useGenieChatMessagesQuery } from "@hooks/genie/useGenieMessagesQuery";

const GenieSettingsScreen = () => {
  const { top, bottom } = useSafeAreaInsets()
  const confirmationModalRef = useRef(null)
  const [createdChatRoomId, setCreatedChatRoomId] = useState<string>('')
  const params = useRoute<RouteProp<{params: {chatRoomId: string}}>>().params||{}
   useGenieChatMessagesQuery({ chatRoomId: createdChatRoomId })
  const chatRoomId = params?.chatRoomId || ''
  const createChatRoomMutation = useCreateGenieChatRoomMutation()
  const { data: frequentlySelectedLanguages = [] } = useFetchInitData({
    select: (data) => data.frequentlySelectedLanguages,
  });
  const piAccuracyFeedbackSheetRef = useRef(null)
  const { data: _selectedLanguages = [] } = useUserDetailsQuery({
    select: (data) => data.languages,
  });
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(_selectedLanguages);
  const onLanguageListChage = useCallback((selectedLanguages: string[]) => {
    //TODO amir complete this save language here
    console.log(">>onLanguageListChage", selectedLanguages)
  }, [])
  const onPressNo = useCallback(()=>{
    confirmationModalRef.current?.dismiss()
  },[])
  const onPressYes = useCallback(async ()=>{
    const result = await createChatRoomMutation.mutateAsync({
      matchChatRoomId: chatRoomId
  });
    await clearSessionId(result.chatroom_id)
    confirmationModalRef.current?.dismiss()
    setCreatedChatRoomId(result.chatroom_id)
  },[chatRoomId, createChatRoomMutation])
  useEffect(()=>{
  },[])
  const onSubmitFeedback = useCallback((feedback: string)=>{
    console.log('>>onSubmitFeedback', feedback)
  },[])
  return <ScreenFrame >
    <View style={{ paddingTop: top, paddingBottom: bottom,flex:1 }}>
      <Header />
      <View style={{ borderRadius: borderRadii.sm, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingHorizontal: dimensions[4], paddingVertical: dimensions[3], gap: dimensions[2], marginTop: dimensions[4], backgroundColor: colors.primary.blueShadesBlue_10, marginHorizontal: dimensions[4] }}>
        <LockIcon color={colors.primary.yaleBlue} size={dimensions[4]} />
        <StyledText style={{ color: colors.typography.onyx }} variant="b2-m">
          This AI chatroom is visible only to you
        </StyledText>
      </View>
      <View style={{ marginHorizontal: dimensions[4], marginTop: dimensions[4], borderRadius: borderRadii.md, backgroundColor: colors.background.white, paddingHorizontal: dimensions[4], paddingVertical: dimensions[6] }}>
        <AnimatedLottieView
          autoPlay
          cacheComposition
          loop

          source={{ uri: LOTTIE_URI }}
          style={{ width: 60, height: 60, alignSelf: "center" }}
        />
        <View style={{ flexDirection: "row", alignItems: "center", gap: dimensions[2], marginTop: dimensions[8] }}>
          <FastImage resizeMode="contain" source={require('@images/user-profile-edit-screen/language.webp')} style={{ width: dimensions[4], height: dimensions[4] }} />
          <StyledText style={{ color: colors.primary.yaleBlue }} variant="b1-m">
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
        <View style={{ height: 1, backgroundColor: colors.divider.dividerWhiteDiv, width: "100%", marginTop: dimensions[8], marginBottom: dimensions[4] }} />
        <TouchableOpacity style={{ flexDirection: "row", alignItems: "center" }} onPress={()=>{
          confirmationModalRef.current?.present()
        }}>
          <DeleteIcon color={colors.primary.yaleBlue} size={dimensions[4]} />
          <StyledText style={{ color: colors.primary.yaleBlue, marginLeft: dimensions[2] }} variant="b1-m">
            {"Clear <usename’s> AI chat history"}
          </StyledText>
        </TouchableOpacity>
        <View style={{ height: 1, backgroundColor: colors.divider.dividerWhiteDiv, width: "100%", marginTop: dimensions[4], marginBottom: dimensions[4] }} />
        <TouchableOpacity style={{ flexDirection: "row", alignItems: "center" }} onPress={()=>{
          piAccuracyFeedbackSheetRef.current?.present()
        }}>
          <FeedbackIcon color={colors.primary.yaleBlue} size={dimensions[4]} />
          <StyledText style={{ color: colors.primary.yaleBlue, marginLeft: dimensions[2] }} variant="b1-m">
            Give feedback
          </StyledText>
        </TouchableOpacity>
      </View>
      <View style={{ flex: 1 }} />
      <View style={{ marginHorizontal:dimensions[4],borderRadius: borderRadii.sm,flexDirection: "row", alignItems: "center", justifyContent: "center", paddingHorizontal: dimensions[4], paddingVertical: dimensions[3], gap: dimensions[2], marginTop: dimensions[4], backgroundColor: colors.primary.blueShadesBlue_10 }}>
        <StyledText style={{ color: colors.typography.onyx }} variant="b2-m">
          Schmooze AI may not be 100% accurate
        </StyledText>
      </View>
    </View>

    <BottomSheet ref={piAccuracyFeedbackSheetRef}>
        <PIAccuracyFeedbackSheet
          isLoading={false}
          showSubtitle = {false}
          title="Share your feedback on schmooze AI"
          titleVariant={'h4'}
          onSubmit={onSubmitFeedback}
        />
      </BottomSheet>
    <CenterModal ref={confirmationModalRef}>
        <ConfirmationModal
        cancelText="No"
        confirmText="Yes"
          highlightWords={[]}
          icon={<DeleteIcon color={colors.semantics.typoRed} size={28}/>}
          subtitle="This cannot be undone"
          title={`Are you sure you want to clear the full AI chat history?`}
          iconWrapperStyle={{
          alignItems: 'center',
          backgroundColor: colors.semantics.cinnamonRedRed_2,
          borderRadius: borderRadii['full'],
          height: 60,
          justifyContent: 'center',
          width: 60,
        }}
          onCancel={onPressNo}
          onConfirm={onPressYes}
        />
      </CenterModal>
  </ScreenFrame>
}
const Header = React.memo(() => {
  const navigation = useNavigation()
  const onBackPress = useCallback(() => {
    navigation.goBack()
  }, [navigation])
  return (
    <View style={styles.header}>
      <TopNavIconButton
        icon={<BackWithShaftIcon size={dimensions[4]} />}
        size="md"
        onPress={onBackPress}
      />
      <View style={styles.headerText}>
        <OutlinedText shadowVariant="sm" variant="h2-pro">
          Schmooze AI settings
        </OutlinedText>
      </View>
    </View>
  )
})
export default React.memo(GenieSettingsScreen)


const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
    width: '100%',
  },


  headerText: { flex: 1 },

});
