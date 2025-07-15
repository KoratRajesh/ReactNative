import { BaseButton, Show, StyledText } from "@components";
import FastImage from "@d11/react-native-fast-image";
import { borderRadii, colors, dimensions } from "@foundation";
import { useFetchProducts } from "@hooks";
import { useNavigation } from "@react-navigation/native";
import type { Baseplan, SKU } from "@types";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Dimensions, Image, ScrollView, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getPurchaseButtonLabel } from "./Pricing/../../utils";
import { PopularChip, PriceCard } from "./Pricing/components";

const WINDOW_WIDTH = Dimensions.get("window").width;
const image = "https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/sexual-wellness-new.png"

const Offersnew = () => {
    const { data } = useFetchProducts({});
    const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null);
    const [selectedPlan, setSelectedPlan] = useState<Baseplan | null>(null);
    const [buttonLabel, setButtonLabel] = useState("Upgrade for ₹67.25/Week");
    const navigation = useNavigation();
    const { top } = useSafeAreaInsets()
    const normalWeeklySubscriptionPrice = "₹99"
    const discount = 10 + "%"
    const userType = 1;//useFeatureValue('onboarding-photo-upload', 0);

    // Extract subscription plans from the products data
    const subscriptionPlans = useMemo(() => {
        if (!data?.data?.SUBSCRIPTION) return [];
        const subscriptionSkus: SKU[] = data.data.SUBSCRIPTION;
        return subscriptionSkus.flatMap((sku) => sku.baseplans);
    }, [data]);

    const type = useMemo(() => {
        return data?.data?.SUBSCRIPTION?.[0]?.type || 'SUBSCRIPTION';
    }, [data]);

    const groupType = useMemo(() => {
        return data?.data?.SUBSCRIPTION?.[0]?.groupType || 'SUBSCRIPTION';
    }, [data]);

    useEffect(() => {
        Image.getSize(
            image,
            (width, height) => {
                setImageDimensions({ width, height });
            },
            (error) => {
                console.error('Error getting image size:', error);
                setImageDimensions({ width: WINDOW_WIDTH, height: 300 });
            }
        );
    }, []);

    // Auto-select first subscription plan by default
    useEffect(() => {
        if (subscriptionPlans.length > 0 && !selectedPlan) {
            const firstPlan = subscriptionPlans[0];
            setSelectedPlan(firstPlan);
            // Use the same label generation logic as PriceCard
            const { label } = getPurchaseButtonLabel(
                firstPlan,
                type === 'CONSUMABLE',
                groupType
            );
            setButtonLabel(label);
        }
    }, [subscriptionPlans, selectedPlan, type, groupType]);

    const imageHeight = useMemo(() => {
        if (!imageDimensions) return WINDOW_WIDTH * (9 / 16);

        const aspectRatio = imageDimensions.width / imageDimensions.height;
        return WINDOW_WIDTH / aspectRatio;
    }, [imageDimensions]);

    const onSelectPlan = useCallback((plan: Baseplan, label: string) => {
        setSelectedPlan(plan);
        setButtonLabel(label);
    }, []);

    const onPressPurchase = useCallback(() => {
        if (selectedPlan) {
            // Handle purchase logic here
            console.log('Purchase plan:', selectedPlan);
        }
    }, [selectedPlan]);

    const offerTextNode = useCallback((isItemSelected: boolean) => {
        return (
            <StyledText
                variant="b2"
                style={{
                    textAlign: 'center',
                    color: isItemSelected ? colors.common.white : colors.common.black,
                }}
            >
                Offer ends on 08-Mar-25
            </StyledText>
        );
    }, []);

    const renderedPlans = useMemo(() => {
        return subscriptionPlans.map((item) => {
            const isItemSelected = selectedPlan?.id === item.id;

            return (
                <View key={item.id}>
                    <PriceCard
                        flow="pricing"
                        groupType={groupType}
                        isSelected={isItemSelected}
                        offerTextComponent={offerTextNode(isItemSelected)}
                        plan={item}
                        type={type}
                        setButtonLabel={(plan, label) => {
                            onSelectPlan(plan, label);
                        }}
                    />
                    <Show when={item.isPopular}>
                        <View style={{ alignSelf: 'center', position: 'absolute', top: -6 }}>
                            <PopularChip />
                        </View>
                    </Show>
                </View>
            );
        });
    }, [subscriptionPlans, selectedPlan, groupType, type, offerTextNode, onSelectPlan]);

    return (
        <View style={{ flex: 1, backgroundColor: colors.background.arcticBlue, }}>
            <ScrollView>
                <TouchableOpacity hitSlop={16} style={{ position: "absolute", top, left: dimensions[6], zIndex: 1 }} onPress={() => navigation.goBack()}>
                    <Image source={require("@assets/images/common/circular-cross.png")} style={{ width: 32, height: 32 }} />
                </TouchableOpacity>
                <FastImage
                    resizeMode="cover"
                    source={{ uri: image }}
                    style={{
                        width: WINDOW_WIDTH,
                        height: imageHeight,
                    }}
                />
                <View style={{ width: WINDOW_WIDTH, alignItems: "center", justifyContent: "center", marginTop: -dimensions[6] }}>
                    <View style={{ paddingHorizontal: dimensions[4], paddingVertical: dimensions[2], backgroundColor: colors.common.black, borderWidth: 2, borderColor: colors.divider.dividerBlueDiv, borderRadius: borderRadii.full }}>
                        <StyledText style={{ color: colors.background.tidalGreen }} variant="h3">{userType == 0 ? `${discount} discount` : `${discount} off premium`}</StyledText>
                    </View>
                </View>
                {
                    userType == 0 ?
                        <View style={{ flex: 1, marginTop: dimensions[6] }}>
                            <View style={{ width: "100%", paddingHorizontal: dimensions[6] }}>
                                <StyledText style={{ textAlign: "center" }} variant="h3">
                                    This is <StyledText style={{ color: colors.primary.blueShadesBlue_4 }} variant="h3">
                                        JUST
                                    </StyledText> for you!
                                </StyledText>
                                <View style={{ height: dimensions[4] }} />
                                <StyledText style={{ color: colors.typography.onyx, textAlign: "center" }} variant="b1-m">
                                    A special offer to find your Special Someone!
                                </StyledText>
                            </View>
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={{
                                    paddingHorizontal: dimensions[5],
                                    paddingTop: dimensions[6],
                                    gap: dimensions[4]
                                }}
                            >
                                {renderedPlans}
                            </ScrollView>
                            <View style={{ width: "100%", marginVertical: dimensions[6] }}>
                                <StyledText style={{ color: colors.typography.blueDisabled_2, textAlign: "center" }} >
                                    PREMIUM INCLUDES
                                </StyledText>
                            </View>
                            <View style={{ width: "100%", flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                                <View style={{ flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                                    <Image source={require("@assets/images/common/supervibes-blank.png")} style={{ marginBottom: dimensions[1], width: dimensions[6], height: dimensions[6] }} />
                                    <StyledText style={{ textAlign: "center" }} variant="b2-m">
                                        5 Supervibes / week
                                    </StyledText>
                                </View>
                                <View style={{ height: "100%", backgroundColor: colors.divider.dividerBlueDiv, width: 1 }} />
                                <View style={{ flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                                    <Image source={require("@assets/images/common/complement-blank.png")} style={{ marginBottom: dimensions[1], width: dimensions[6], height: dimensions[6] }} />
                                    <StyledText style={{ textAlign: "center" }} variant="b2-m">
                                        2 Compliments/ week
                                    </StyledText>
                                </View>
                                <View style={{ height: "100%", backgroundColor: colors.divider.dividerBlueDiv, width: 1 }} />
                                <View style={{ flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                                    <Image source={require("@assets/images/common/profile-reads-blank.png")} style={{ marginBottom: dimensions[1], width: dimensions[6], height: dimensions[6] }} />
                                    <StyledText style={{ textAlign: "center" }} variant="b2-m">
                                        2x profiles everyday
                                    </StyledText>
                                </View>
                            </View>
                        </View>
                        : <View style={{ flex: 1, marginTop: dimensions[6], paddingHorizontal: dimensions[5], paddingVertical: dimensions[6], alignItems: "flex-start" }}>
                            <StyledText variant="h2">
                                Got plans this Saturday? If not, it’s time to make them!
                            </StyledText>
                            <View style={{ height: dimensions[5] }} />
                            <StyledText style={{ color: colors.typography.onyx }} variant="b1-m">
                                Be seen more and find matches faster, with Premium
                            </StyledText>
                            <View style={{ height: dimensions[5] }} />
                            <View style={{ flex: 1, alignItems: "center", justifyContent: "center", flexDirection: "row" }}>
                                <Image source={require("@assets/images/common/supervibes-blank.png")} style={{ marginRight: dimensions[2], width: dimensions[6], height: dimensions[6] }} />
                                <StyledText style={{ textAlign: "center" }} variant="b1-m">
                                    <StyledText style={{ textAlign: "center", color: colors.primary.blueShadesBlue_4 }} variant="b2-m"> 5</StyledText> Supervibes / week
                                </StyledText>
                            </View>
                            <View style={{ flex: 1, alignItems: "center", justifyContent: "center", flexDirection: "row", marginTop: dimensions[4] }}>
                                <Image source={require("@assets/images/common/complement-blank.png")} style={{ marginRight: dimensions[2], width: dimensions[6], height: dimensions[6] }} />
                                <StyledText style={{ textAlign: "center" }} variant="b1-m">
                                    <StyledText style={{ textAlign: "center", color: colors.primary.blueShadesBlue_4 }} variant="b2-m"> 2</StyledText> Compliments/ week
                                </StyledText>
                            </View>
                            <View style={{ flex: 1, alignItems: "center", justifyContent: "center", flexDirection: "row", marginTop: dimensions[4] }}>
                                <Image source={require("@assets/images/common/profile-reads-blank.png")} style={{ marginRight: dimensions[2], width: dimensions[6], height: dimensions[6] }} />
                                <StyledText style={{ textAlign: "center" }} variant="b1-m">
                                    <StyledText style={{ textAlign: "center", color: colors.primary.blueShadesBlue_4 }} variant="b2-m"> 2x </StyledText> profiles everyday
                                </StyledText>
                            </View>

                        </View>
                }
            </ScrollView>
            <View style={{
                backgroundColor: colors.common.white,
                borderTopColor: colors.monoVariants.chillGrey_2,
                borderTopWidth: 1.2,
                gap: 12,
                paddingBottom: dimensions[8],
                paddingHorizontal: dimensions[3],
                paddingTop: dimensions[3],
            }}>
                {userType == 1 && <StyledText style={{ textAlign: "center", color: colors.primary.blueShadesBlue_4, textDecorationLine: "line-through" }} variant="b2-m">{`Normal price ${normalWeeklySubscriptionPrice}`}</StyledText>}
                <BaseButton
                    icon={null}
                    isDisabled={!selectedPlan}
                    isLoading={false}
                    label={buttonLabel}
                    onPress={onPressPurchase}
                />
                <Timer timeInMs={10000} onTimeEnd={() => { }} />
            </View>
        </View>
    );
};

export default Offersnew;

const Timer = React.memo(({ timeInMs, onTimeEnd }: { timeInMs: number, onTimeEnd: () => void }) => {
    const [remainingTime, setRemainingTime] = useState(timeInMs);

    useEffect(() => {
        setRemainingTime(timeInMs);
    }, [timeInMs]);

    useEffect(() => {
        const interval = setInterval(() => {
            setRemainingTime(prev => {
                const newTime = prev - 1000;
                if (newTime <= 0) {
                    onTimeEnd();
                    return 0;
                }
                return newTime;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [onTimeEnd]);

    const time = useMemo(() => {
        const hours = Math.floor(remainingTime / 3600000);
        const minutes = Math.floor((remainingTime % 3600000) / 60000);
        const seconds = Math.floor((remainingTime % 60000) / 1000);
        return { hours, minutes, seconds }
    }, [remainingTime])

    const formatTime = (value: number) => value.toString().padStart(2, '0');

    return (
        <StyledText style={{ color: colors.typography.onyx, textAlign: "center" }} variant="b2-m">
            ⏳ Offer ends in {formatTime(time.hours)}:{formatTime(time.minutes)}:{formatTime(time.seconds)} Hrs
        </StyledText>
    )
})