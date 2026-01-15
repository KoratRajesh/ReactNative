import {
  ArrowIcon,
  DeleteIcon,
  ForwardIcon,
  InfoIcon,
  PrimaryButton,
  Show,
  StyledText,
  TextButton,
} from '@components';
import { colors } from '@foundation';
import { useFetchAvailableItems } from '@hooks';
import { Platform, Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import styles from './styles';
import { formatSubscriptionDate } from '@utils';

const headerList = {
  SUBSCRIPTION: {
    header_bg_url:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/purchase-assets/lite_bg.png',
    header_image_url:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/purchase-assets/lite.png',
  },
  SUBSCRIPTION_PLUS: {
    header_bg_url:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/purchase-assets/pro_bg.png',
    header_image_url:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/purchase-assets/pro.png',
  },
  SUBSCRIPTION_VIP: {
    header_bg_url:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/purchase-assets/max_bg.png',
    header_image_url:
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/purchase-assets/max.png',
  },
};
const PurchaseInfoModal = ({
  onDismiss,
  type,
  onPressButton,
  onPressText,
  onPressManageSubscription,
}: {
  onDismiss: () => void;
  type: string;
  onPressButton: () => void;
  onPressText?: () => void;
  onPressManageSubscription?: () => void;
}) => {
  let buttonLabel = '';
  if (type === 'PAUSE') {
    buttonLabel = 'Pause account';
  } else {
    buttonLabel = 'Delete anyway';
  }

  const { data } = useFetchAvailableItems();
  const hasPremium = data?.hasPremium ?? false;
  const haslifetime =
    hasPremium && data?.premiumDetails.validityType === 'LIFETIME';
  const groupType = data?.premiumDetails.groupType ?? 'SUBSCRIPTION';
  const premiumAssets = headerList[groupType];

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onDismiss} />
      <View style={styles.modalWrapper}>
        <StyledText style={styles.headerText} variant="h3">
          {hasPremium
            ? haslifetime
              ? 'You have a lifetime subscription'
              : 'You have an active subscription'
            : 'You have unused paid features'}
        </StyledText>
        <StyledText style={styles.infoText} variant="b1-m">
          {type == 'PAUSE'
            ? 'If you pause account, you cannot use the supervibes / compliments till you unpause. 2x memes will be available.'
            : haslifetime
            ? 'Lifetime subscription includes weekly premium feature credits that will be lost if you delete your account.'
            : 'On deleting your account, you will lose any unused features credited to you'}
        </StyledText>
        <Show when={hasPremium ? !haslifetime : false}>
          <View style={styles.activeUntilWrapper}>
            <StyledText
              style={styles.activeUntilText}
              variant="b2-m"
            >{`Active until: ${formatSubscriptionDate(
              data?.premiumDetails?.subscriptionEndDate ?? ''
            )}`}</StyledText>
          </View>
        </Show>
        <Show
          when={hasPremium}
          fallback={
            <View
              style={{
                width: '100%',
                gap: 12,
                marginVertical: 12,
              }}
            >
              <Show when={(data?.itemsAvailable.compliment ?? 0) > 0}>
                <View style={styles.itemInfoWrapper}>
                  <FastImage
                    source={require('@images/user-profile/ThunderCircle.webp')}
                    style={{
                      height: 32,
                      width: 32,
                    }}
                  />
                  <View
                    style={{
                      gap: 6,
                    }}
                  >
                    <StyledText variant="b2-b">Compliment</StyledText>
                    <StyledText
                      variant="b2-m"
                      style={{
                        color: colors.typography.onyx,
                      }}
                    >{`${data?.itemsAvailable.compliment} left`}</StyledText>
                  </View>
                </View>
              </Show>
              <Show when={(data?.itemsAvailable.superlike ?? 0) > 0}>
                <View style={styles.itemInfoWrapper}>
                  <FastImage
                    source={require('@images/user-profile/SuperlikeCircle.webp')}
                    style={{
                      height: 32,
                      width: 32,
                    }}
                  />
                  <View
                    style={{
                      gap: 6,
                    }}
                  >
                    <StyledText variant="b2-b">Supervibe</StyledText>
                    <StyledText
                      variant="b2-m"
                      style={{
                        color: colors.typography.onyx,
                      }}
                    >{`${data?.itemsAvailable.superlike} left`}</StyledText>
                  </View>
                </View>
              </Show>
              <Show
                when={
                  (data?.itemsAvailable.twoXMemes ?? 0) > 0 && type != 'PAUSE'
                }
              >
                <View style={styles.itemInfoWrapper}>
                  <FastImage
                    resizeMode="contain"
                    source={require('@images/match-recommendation-screen/two-x-profile.webp')}
                    style={{
                      height: 32,
                      width: 32,
                    }}
                  />
                  <View
                    style={{
                      gap: 6,
                    }}
                  >
                    <StyledText variant="b2-b">2x Memes everyday</StyledText>
                    <StyledText
                      variant="b2-m"
                      style={{
                        color: colors.typography.onyx,
                      }}
                    >{`${data?.itemsAvailable.twoXMemes} days left`}</StyledText>
                  </View>
                </View>
              </Show>
            </View>
          }
        >
          <View style={styles.buttonWrapper}>
            <View style={styles.carouselItem}>
              <FastImage
                resizeMode="cover"
                source={{ uri: premiumAssets.header_bg_url }}
                style={styles.bgGradient}
              />
              <FastImage
                resizeMode="contain"
                source={{ uri: premiumAssets.header_image_url }}
                style={styles.headerIcon}
              />
            </View>
            <Pressable
              style={styles.manageSubscription}
              onPress={onPressManageSubscription}
            >
              <StyledText
                style={{ color: colors.primary.yaleBlue }}
                variant="h4"
              >
                Manage subscription
              </StyledText>
              <ForwardIcon
                color={colors.primary.yaleBlue}
                size={14}
                strokeWidth={2}
              />
            </Pressable>
          </View>
        </Show>
        <Show when={hasPremium}>
          <View
            style={{
              width: '100%',
              height: 1.2,
              backgroundColor: colors.background.arcticBlue,
              marginBottom: 12,
            }}
          />
        </Show>
        <Show when={hasPremium}>
          <View
            style={{
              flexDirection: 'row',
              backgroundColor:
                type === 'PAUSE'
                  ? colors.monoVariants.chillGrey_1
                  : colors.primary.blueShadesBlue_11,
              borderRadius: 8,
              padding: 12,
              gap: 8,
              borderWidth: 1.2,
              borderColor:
                type === 'PAUSE'
                  ? colors.monoVariants.chillGrey_2
                  : colors.divider.dividerWhiteDiv,
              marginBottom: 12,
            }}
          >
            <View style={{ top: 2 }}>
              <InfoIcon color={colors.semantics.cinnamonRed} />
            </View>
            <StyledText
              variant={type === 'PAUSE' ? 'b1-m' : 'b2-m'}
              style={{
                flex: 1,
                color:
                  type === 'PAUSE'
                    ? colors.semantics.cinnamonRed
                    : colors.typography.vampireBlack,
              }}
            >
              {type === 'PAUSE'
                ? 'Pausing account will not pause auto renewal of your subscription, if any'
                : haslifetime
                ? 'If you create a new account later, this subscription will not be transferred'
                : `Please cancel any auto-renewal of your subscription from the ${
                    Platform.OS === 'android' ? 'Play' : 'App'
                  } Store`}
            </StyledText>
          </View>
        </Show>
        <View style={styles.buttonWrapper}>
          <PrimaryButton
            label={buttonLabel}
            icon={
              type === 'PAUSE' ? null : (
                <DeleteIcon
                  color={colors.common.white}
                  fillColor={colors.common.transparent}
                  strokeWidth={2.4}
                />
              )
            }
            onPress={onPressButton}
          />
        </View>
        {type === 'PAUSE' ? (
          <View style={styles.textButton}>
            <TextButton
              icon={<ArrowIcon color={colors.primary.yaleBlue} />}
              label={`I don't want to pause my account`}
              onPress={onPressText}
            />
          </View>
        ) : null}
      </View>
    </View>
  );
};

export default PurchaseInfoModal;
