import { BaseButton, BotIcon, RefreshIcon, StyledText } from "@components";
import FastImage from "@d11/react-native-fast-image";
import { colors, dimensions } from "@foundation";
import { LinearGradient } from "expo-linear-gradient";
import React, { useRef, useState } from "react";
import { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { styles, gradientColors, gradientProps } from "./styles";
import { KeyboardAvoidingView, Platform, View } from "react-native";
const PokeMessage = React.memo(({onSend}:{onSend:(text:string)=>void})=>{
  const inputRef = useRef(null);
  const [inputText, setInputText] = useState('');
    return (
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.pokeMessageContainer}
        >
        <View style={styles.pokeMessageContent}>
        <LinearGradient 
          colors={gradientColors.pokeMessage}
          {...gradientProps.pokeMessage}
          style={styles.pokeMessageGradient}
        >
            <View style={styles.pokeMessageHeader}>
                    <BotIcon color={colors.greenShades.gShadesGreen_10} size={dimensions[5]}/>
                    <StyledText style={styles.pokeMessageHeaderText} variant="b2-m">
                    Schmooze AI
                    </StyledText>
            </View>
            <BottomSheetTextInput
            ref={inputRef}
            autoFocus
            multiline
            autoCapitalize='none'
            autoCorrect={false}
            placeholder="Write a poke messagea..."
            style={styles.pokeMessageTextInput}
            value={inputText}
            onChangeText={setInputText}
            />
        </LinearGradient>
        <View style={styles.pokeMessageFooter}>
              <View style={styles.pokeMessageFooterSpacer}/>
              <View style={styles.pokeMessageRetrySection}>
                <StyledText style={styles.pokeMessageRetryText} variant="b1-m">
                Retry
                </StyledText>
                <RefreshIcon color={colors.background.tidalGreen} size={dimensions[4]}/>
              </View>
              <View style={styles.pokeMessageButtonSpacer}/>
              <BaseButton
              icon={<FastImage source={require('@images/poke/poke.webp')} style={styles.pokeIcon} />}
              iconPosition="right"
              label="Send as Poke"
              size="sm"
              onPress={()=>onSend(inputText)}
              />
            </View>
        </View>
        </KeyboardAvoidingView>
    )
})

export default PokeMessage