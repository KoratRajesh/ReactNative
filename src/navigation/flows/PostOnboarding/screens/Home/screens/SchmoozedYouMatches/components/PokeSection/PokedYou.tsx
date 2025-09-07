import FastImage from "@d11/react-native-fast-image";
import { View, ScrollView, ImageBackground, TouchableOpacity } from "react-native";
import { styles, gradientColors, gradientProps } from "./styles";
import { colors, dimensions } from "@foundation";
import { ArrowIcon, BotIcon, Show, StyledText } from "@components";
import React, { useCallback } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";

const PokedYou = () => {
    const seeAllPokedYou = useCallback(()=>{

    },[])
    const shouldRenderBlurView = false
    return (
        <LinearGradient
            colors={gradientColors.pokedYou}
            {...gradientProps.pokedYou}
            style={styles.pokedYouContainer}
        >
            <View style={styles.pokedYouHeader}>
                <View style={styles.pokedYouTitleRow}>
                    <FastImage source={require('@images/poke/poke.webp')} style={styles.pokedYouIcon} />
                    <StyledText style={styles.pokedYouTitleText} variant="h2">
                        Poked you
                    </StyledText>
                </View>
                <StyledText variant="b2-i">
                    A special nudge for you!
                </StyledText>
            </View>
            <View style={styles.pokedYouSpacer} />
            <ScrollView contentContainerStyle={styles.pokedYouScrollContent}>


                <ImageBackground
                    imageStyle={styles.pokedYouImageStyle}
                    source={{ uri: 'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_40fa6a8a-10b5-4fdd-9654-448455eaac47.jpg' }}
                    style={styles.pokedYouImageBackground}
                >
                    <Show
                    fallback={null}
                    when={shouldRenderBlurView}
                    >
                        <ItemBlurView seeAllPokedYou={seeAllPokedYou}/>
                    </Show>

                    <LinearGradient
                        colors={gradientColors.pokedYouImage}
                        style={styles.pokedYouImageGradient}
                        {...gradientProps.pokedYouImage}
                    >

                        <View style={styles.imageSpacer} />
                        <View>

                            <View style={styles.pokedYouNameContainer}>

                                <StyledText style={styles.nameText} variant="h3">
                                    Yamini, 20
                                </StyledText>
                                <FastImage source={require('@images/profile-verification-screen/verified-icon.webp')} />
                            </View>

                            <ScrollView
                                horizontal
                                nestedScrollEnabled
                                contentContainerStyle={styles.tagsScrollContent}
                                scrollEventThrottle={16}
                                showsHorizontalScrollIndicator={false}
                            >
                                {[
                                    { text: "active now", icon: <BotIcon size={dimensions[3]} /> },
                                    { text: "ranchi", icon: <BotIcon size={dimensions[3]} /> },
                                    { text: "lwskdskda sdjsj", icon: <BotIcon size={dimensions[3]} /> },
                                    { text: "sdjksdjk", icon: <BotIcon size={dimensions[3]} /> },
                                    { text: "sdjksjk", icon: <BotIcon size={dimensions[3]} /> }
                                ].map((item, index) => {
                                    return <View key={item.text} style={[styles.tagItem, !index ? styles.tagItemFirst : styles.tagItemNotFirst, styles.pokedYouTagItemBlack]}>
                                        {item.icon}
                                        <StyledText style={styles.tagText} variant="c1-m">{item.text}</StyledText>
                                    </View>
                                })}
                            </ScrollView>
                        </View>

                        <View style={styles.pokedYouMessageContainer}>
                            <StyledText numberOfLines={3} variant="b2-m">

                                Are you a dance instructor? Because I’m ready to fall for you like it’s my final performance!
                            </StyledText>
                        </View>
                    </LinearGradient>
                </ImageBackground>
            </ScrollView>
        </LinearGradient>
    )
}

export default React.memo(PokedYou);

const ItemBlurView = ({seeAllPokedYou}:{seeAllPokedYou:()=>void})=>{
    return   <BlurView 
    style={styles.blurView}
  tint="dark" >
    <View style={styles.blurViewContainer}>
      <StyledText style={styles.blurViewText} variant="b2-m">
      View all who poked you!
      </StyledText>
      <TouchableOpacity 
      style={styles.blurViewButton}
      onPress={seeAllPokedYou}>
          <StyledText style={styles.blurViewButtonText} variant="b2-m">
          See all (8)
          </StyledText>
          <ArrowIcon color={colors.primary.yaleBlue} size={dimensions[4]}/>
      </TouchableOpacity>
    </View>
  </BlurView>
}