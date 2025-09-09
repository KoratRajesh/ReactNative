import { ArrowIcon, BaseButton, BotIcon, EyeIcon, StyledText } from "@components";
import FastImage from "@d11/react-native-fast-image";
import { colors, dimensions } from "@foundation";
import React, { useCallback } from "react";
import { Dimensions, ImageBackground, Pressable, ScrollView, TouchableOpacity, View } from "react-native";
import { Path, Svg } from "react-native-svg";
import { LinearGradient } from "expo-linear-gradient";
import { styles, gradientColors, gradientProps } from "./styles";
import { useToPokeProfiles } from "@hooks/poke";
import { MatchProfile } from "@api/v3/matches/types";
import { AnalyticsManager } from "@managers";
import { EventEnum } from "@managers";
import { CompositeScreenProps, useNavigation } from "@react-navigation/native";
import { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { HomeScreenTabParamList } from "@navigation/flows/PostOnboarding/screens";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { PostOnboardingFlowStackParamList } from "@navigation/flows/PostOnboarding/types";

const WINDOW_WIDTH = Dimensions.get('window').width;
type Props = CompositeScreenProps<
  BottomTabScreenProps<HomeScreenTabParamList, 'MemeSwipe'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;
type NavigationProp = Props['navigation'];
const ToPoke = React.memo(() => {
    const navigation = useNavigation<NavigationProp>()
    const { data: pokeProfiles, isLoading } = useToPokeProfiles();
    const onPressButton = useCallback((item:MatchProfile) => {
        if(
            !item
        ) {
            return
        }
            const isComplimented = item?.matchUserActions?.compliments.length > 0;
            const isSuperLiked = item?.matchUserActions?.isSuperliked;
            const isSchmooze = item?.matchDetails?.otherUserStatus ?? false;
            if(isSchmooze) return;
            AnalyticsManager.logEvent({ 
              eventType: EventEnum.Poke,
              eventName: 'Clicked profile',
              properties: {
                type: isSuperLiked
                  ? 'Supervibed'
                  : isComplimented
                  ? 'Complimented'
                  : isSchmooze
                  ? 'Schmoozed'
                  : 'normal',
              },
            });
              navigation.navigate('PokeProfile', {
                type: 'pending',
                parent: 'meme-swipe',
                pokeProfile: item,
              });
            
    }, [navigation]);

    const onKnowMorePress = useCallback(() => {

    }, []);
    if (isLoading || !pokeProfiles?.length) {
        return null;
    }
    return (<View>
        <HeaderBackgroundSvg />



        <LinearGradient
            colors={gradientColors.main}
            {...gradientProps.main}
            style={styles.gradientContainer}
        >
            <StyledText style={styles.titleText} variant="h4-i">
                They checked you out but didn’t react
            </StyledText>
            <View style={styles.spacer} />
            <ScrollView horizontal contentContainerStyle={styles.horizontalScrollContent} showsHorizontalScrollIndicator={false}>
                {
                    pokeProfiles.map((item:MatchProfile,index:number)=>{
                        if(!item){
                            return null;
                        }
                        return (
                            <Pressable 
                            key={(item?.otherUserProfile?.bio+item?.otherUserProfile?.userId)+index.toString()}
                            style={styles.cardContainer} onPress={()=>{
                                onPressButton(item)
                            }}>
                            <View style={styles.headerSection}>
                                <EyeIcon color={colors.primary.yaleBlue} fillColor={colors.primary.blueShadesBlue_9} size={dimensions[3]} />
                                <StyledText style={styles.headerText} variant="c1-m">
                                    Saw your profile yesterday
                                </StyledText>
                            </View>
        
        
        
                            <ImageBackground
                                source={{ uri: 'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_40fa6a8a-10b5-4fdd-9654-448455eaac47.jpg' }}
                                style={styles.imageBackground}
                            >
                                <LinearGradient
                                    {...gradientProps.image}
                                    colors={gradientColors.image}
                                    style={styles.imageGradient}
                                >
                                    <View style={styles.imageSpacer} />
                                    <View style={styles.nameSection}>
        
                                        <StyledText style={styles.nameText} variant="h3">
                                            Yamini, 20
                                        </StyledText>
                                        <FastImage source={require('@images/profile-verification-screen/verified-icon.webp')} />
                                    </View>
                                </LinearGradient>
                            </ImageBackground>
                            {/* footer section */}
                            <View style={styles.footerSection}>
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
                                        return <View key={`tag-${item.text}`} style={[styles.tagItem, !index ? styles.tagItemFirst : styles.tagItemNotFirst]}>
                                            {item.icon}
                                            <StyledText style={styles.tagText} variant="c1-m">{item.text}</StyledText>
                                        </View>
                                    })}
                                </ScrollView>
                                <View style={styles.buttonContainer}>
                                    <BaseButton icon={<FastImage source={require('@images/poke/poke.webp')} style={styles.pokeIcon} />} label={'Poke'} size="lg" onPress={()=>{
                                        onPressButton(item)
                                    }} />
                                </View>
                            </View>
                        </Pressable>
                        )
                    })
                }
                <View style={styles.cardContainer}>
                    <View style={styles.headerSection}>
                        <EyeIcon color={colors.primary.yaleBlue} fillColor={colors.primary.blueShadesBlue_9} size={dimensions[3]} />
                        <StyledText style={styles.headerText} variant="c1-m">
                            Saw your profile yesterday
                        </StyledText>
                    </View>



                    <ImageBackground
                        source={{ uri: 'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_40fa6a8a-10b5-4fdd-9654-448455eaac47.jpg' }}
                        style={styles.imageBackground}
                    >
                        <LinearGradient
                            {...gradientProps.image}
                            colors={gradientColors.image}
                            style={styles.imageGradient}
                        >
                            <View style={styles.imageSpacer} />
                            <View style={styles.nameSection}>

                                <StyledText style={styles.nameText} variant="h3">
                                    Yamini, 20
                                </StyledText>
                                <FastImage source={require('@images/profile-verification-screen/verified-icon.webp')} />
                            </View>
                        </LinearGradient>
                    </ImageBackground>
                    {/* footer section */}
                    <View style={styles.footerSection}>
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
                                return <View key={`tag-${item.text}`} style={[styles.tagItem, !index ? styles.tagItemFirst : styles.tagItemNotFirst]}>
                                    {item.icon}
                                    <StyledText style={styles.tagText} variant="c1-m">{item.text}</StyledText>
                                </View>
                            })}
                        </ScrollView>
                        <View style={styles.buttonContainer}>
                            <BaseButton icon={<FastImage source={require('@images/poke/poke.webp')} style={styles.pokeIcon} />} label={'Poke'} size="lg" onPress={onPressButton} />
                        </View>
                    </View>
                </View>
            </ScrollView>
            <TouchableOpacity
                style={styles.knowMoreButton}
                onPress={onKnowMorePress}>
                <StyledText style={styles.knowMoreText} variant="b2-m">
                    Know more
                </StyledText>
                <ArrowIcon color={colors.primary.yaleBlue} size={dimensions[3]} />
            </TouchableOpacity>
        </LinearGradient>
    </View>);
});

export default ToPoke;

const HeaderBackgroundSvg = React.memo(() => {
    return (
        <Svg fill="none" height={dimensions[4]} viewBox="0 0 376 16" width={WINDOW_WIDTH} >
            <Path d="M375.5 13.9436C227 -4.64763 150.5 -4.64797 0.500001 13.9433L0.500001 16L375.5 16L375.5 13.9436Z" fill="white" />
        </Svg>

    )
})