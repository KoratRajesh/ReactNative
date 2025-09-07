import { ArrowIcon, BaseButton, BotIcon, EyeIcon, StyledText } from "@components";
import FastImage from "@d11/react-native-fast-image";
import {  colors, dimensions } from "@foundation";
import React, { Component } from "react";
import { Dimensions, ImageBackground, ScrollView, TouchableOpacity, View } from "react-native";
import { Path, Svg } from "react-native-svg";
import { LinearGradient } from "expo-linear-gradient";
import { styles, gradientColors, gradientProps } from "./styles";

const WINDOW_WIDTH = Dimensions.get('window').width;
export default React.memo(class ToPoke extends Component {
    constructor(props){
        super(props)
    }
    onPressButton= ()=>{

    }
    onKnowMorePress = ()=>{
        
    }
    render() {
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
                                    {text:"active now", icon:<BotIcon size={dimensions[3]} />}, 
                                    {text:"ranchi", icon:<BotIcon size={dimensions[3]} />},
                                    {text:"lwskdskda sdjsj", icon:<BotIcon size={dimensions[3]} />},
                                    {text:"sdjksdjk", icon:<BotIcon size={dimensions[3]} />},
                                    {text:"sdjksjk", icon:<BotIcon size={dimensions[3]} />}
                                ].map((item, index) => {
                                    return <View key={index} style={[styles.tagItem, !index ? styles.tagItemFirst : styles.tagItemNotFirst]}>
                                        {item.icon}
                                        <StyledText style={styles.tagText} variant="c1-m">{item.text}</StyledText>
                                    </View>
                                })}
                            </ScrollView>
                            <View style={styles.buttonContainer}>
                                <BaseButton icon={<FastImage source={require('@images/poke/poke.webp')} style={styles.pokeIcon}/>} label={'Poke'} size="lg" onPress={this.onPressButton} />
                            </View>
                        </View>
                    </View>
                </ScrollView>
                <TouchableOpacity
                style={styles.knowMoreButton}
                onPress={this.onKnowMorePress}>
                    <StyledText style={styles.knowMoreText} variant="b2-m">
                        Know more
                    </StyledText>
                    <ArrowIcon color={colors.primary.yaleBlue} size={dimensions[3]} />
                </TouchableOpacity>
            </LinearGradient>
        </View>)
    }
})

const HeaderBackgroundSvg = React.memo(() => {
    return (
        <Svg fill="none" height={dimensions[4]} viewBox="0 0 376 16" width={WINDOW_WIDTH} >
            <Path d="M375.5 13.9436C227 -4.64763 150.5 -4.64797 0.500001 13.9433L0.500001 16L375.5 16L375.5 13.9436Z" fill="white" />
        </Svg>

    )
})