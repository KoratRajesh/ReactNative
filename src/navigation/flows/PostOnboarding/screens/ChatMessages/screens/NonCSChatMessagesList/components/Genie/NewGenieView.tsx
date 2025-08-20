import { BottomModal, BottomModalRef, EditPen, StyledText } from "@components";
import { TouchableOpacity, View } from "react-native";
import { AskAiBottomSheetProps,ActionType } from "./types";
import { useCallback, useEffect, useRef, useState } from "react";
import { borderRadii, colors, dimensions } from "@foundation";

const NewGenieView = () => {
    const askAiBottomSheetRef = useRef<BottomModalRef>(undefined);
    const [notRepliedToPreviousMesssage,setNotRepliedToPreviousMesssage] = useState(false);
    useEffect(() => {
        setTimeout(() => {
            askAiBottomSheetRef.current?.present()
        })
    }, [])
    const onActionSelected = useCallback((type:ActionType) => {
        //TODO: Implement action selected
        askAiBottomSheetRef.current?.dismiss()
    },[])
    return <View style={{ flex: 1 }}>
        <AskAiBottomSheet ref={askAiBottomSheetRef} notRepliedToPreviousMesssage={notRepliedToPreviousMesssage} onActionSelected={onActionSelected} />
    </View>
};

export default NewGenieView;


const AskAiBottomSheet = ({ ref, userName,notRepliedToPreviousMesssage,onActionSelected }: AskAiBottomSheetProps) => {
    return <BottomModal ref={ref}>
        <View style={{ padding: dimensions[4], paddingTop: dimensions[52 / 4] }}>
            <StyledText variant="h4">
                How can I help you talk to {userName}?
            </StyledText>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: dimensions[4], width: "100%" }}>
                <TouchableOpacity
                style={{ height:118,flex: 1, borderRadius: borderRadii.md, borderWidth: 1, borderColor: colors.divider.dividerBlueDiv,padding:dimensions[4] }}
                onPress={()=>onActionSelected?.(ActionType.START_CONVERSATION)} >
                    <StyledText style={{color:colors.primary.yaleBlue}} variant="b1-m">
                    Start a conversation
                    </StyledText>
                    <View style={{flex:1,alignItems:"space-between"}}>
                    <View style={{flex:1}}/>
                        <EditPen color={colors.primary.yaleBlue}/>
                    </View>
                </TouchableOpacity>
                <View style={{width:dimensions[4]}}/>
                <TouchableOpacity 
                style={{ height:118,flex: 1, borderRadius: borderRadii.md, borderWidth: 1, borderColor: colors.divider.dividerBlueDiv,padding:dimensions[4] }}
                onPress={()=>onActionSelected?.(ActionType.PERSONALIZE_TEXT)} >
                    <StyledText style={{color:colors.primary.yaleBlue}} variant="b1-m">
                    Personalize text for her
                    </StyledText>
                    <View style={{flex:1,alignItems:"space-between"}}>
                        <View style={{flex:1}}/>
                        <EditPen color={colors.primary.yaleBlue}/>
                    </View>
                </TouchableOpacity>
            </View>
            <View style={{opacity:notRepliedToPreviousMesssage?1:0.5, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: dimensions[4], width: "100%",marginTop:dimensions[4] }}>
                <TouchableOpacity 
                disabled={!notRepliedToPreviousMesssage}
                style={{ height:118,flex: 1, borderRadius: borderRadii.md, borderWidth: 1, borderColor: colors.divider.dividerBlueDiv,padding:dimensions[4] }}
                onPress={()=>onActionSelected?.(ActionType.EXPLAIN_MESSAGE)} >
                    <StyledText style={{color:colors.primary.yaleBlue}} variant="b1-m">
                    Explain her message
                    </StyledText>
                    <View style={{flex:1,alignItems:"space-between"}}>
                    <View style={{flex:1}}/>
                        <EditPen color={colors.primary.yaleBlue}/>
                    </View>
                </TouchableOpacity>
                <View style={{width:dimensions[4]}}/>
                <TouchableOpacity 
                disabled={!notRepliedToPreviousMesssage}
                style={{ height:118,flex: 1, borderRadius: borderRadii.md, borderWidth: 1, borderColor: colors.divider.dividerBlueDiv,padding:dimensions[4] }}
                onPress={()=>onActionSelected?.(ActionType.REPLY_TO_MESSAGE)} >
                    <StyledText style={{color:colors.primary.yaleBlue}} variant="b1-m">
                    Reply to her message
                    </StyledText>
                    <View style={{flex:1,alignItems:"space-between"}}>
                        <View style={{flex:1}}/>
                        <EditPen color={colors.primary.yaleBlue}/>
                    </View>
                </TouchableOpacity>
            </View>
        </View>
    </BottomModal>
}
