import {
  ArrowIcon,
  BaseButton,
  InfoIcon,
  Show,
  StyledText,
  TextButton,
} from '@components';
import { colors } from '@foundation';
import { useFetchAvailableItems } from '@hooks';
import { convertBase100ToHex } from '@utils';
import { Platform, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';

const PurchaseInfoModal = ({
  onDismiss,
  type,
  onPressButton,
  onPressText,
}: {
  onDismiss: () => void;
  type: string;
  onPressButton: () => void;
  onPressText?: () => void;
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
  const { bottom } = useSafeAreaInsets();

  return (
    <>
      <Pressable
        style={{
          flex: 1,
          backgroundColor:
            colors._newColors.common.black + convertBase100ToHex(50),
        }}
        onPress={onDismiss}
      />
      <View style={[styles.modalWrapper, { bottom: bottom + 20 }]}>
        <StyledText
          variant="h3"
          style={{
            color: colors._newColors.typography.vampireBlack,
          }}
        >
          {hasPremium
            ? haslifetime
              ? 'You have a lifetime subscription'
              : 'You have an active subscription'
            : 'You have unused paid features'}
        </StyledText>
        <StyledText
          variant="b1-m"
          style={{
            color: colors._newColors.typography.onyx,
            textAlign: 'center',
          }}
        >
          {type === 'PAUSE'
            ? 'If you pause account, you cannot use the supervibes / compliments till you unpause. 2x memes will be available.'
            : haslifetime
            ? 'Lifetime subscription includes weekly premium feature credits that will be lost if you delete your account.'
            : 'On deleting your account, you will lose any unused features credited to you'}
        </StyledText>
        <Show when={hasPremium ? !haslifetime : false}>
          <StyledText
            style={{
              color: colors._newColors.primary.yaleBlue,
            }}
          >{`Active until: ${
            data?.premiumDetails.subscriptionEndDate.split(',')[0]
          }`}</StyledText>
        </Show>
        <Show
          when={hasPremium}
          fallback={
            <View
              style={{
                width: '100%',
                gap: 12,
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
                        color: colors._newColors.typography.onyx,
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
                        color: colors._newColors.typography.onyx,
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
                    source={require('@images/user-profile/2xMeme.webp')}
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
                        color: colors._newColors.typography.onyx,
                      }}
                    >{`${data?.itemsAvailable.twoXMemes} days left`}</StyledText>
                  </View>
                </View>
              </Show>
            </View>
          }
        >
          <View
            style={{
              width: '100%',
              gap: 12,
              marginTop: 12,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                gap: 12,
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  padding: 8,
                  flex: 1,
                  borderRadius: 12,
                  gap: 8,
                  alignItems: 'center',
                  backgroundColor: colors._newColors.monoVariants.chillGrey_1,
                }}
              >
                <FastImage
                  source={require('@images/user-profile/SuperlikeCircle.webp')}
                  style={{
                    height: 32,
                    width: 32,
                  }}
                />
                <View
                  style={{
                    gap: 8,
                  }}
                >
                  <StyledText variant="b2-b">Supervibe</StyledText>
                  <StyledText
                    variant="b2-m"
                    style={{
                      color: colors._newColors.typography.onyx,
                    }}
                  >
                    5 per week
                  </StyledText>
                </View>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  padding: 8,
                  borderRadius: 12,
                  flex: 1,
                  gap: 8,
                  alignItems: 'center',
                  backgroundColor: colors._newColors.monoVariants.chillGrey_1,
                }}
              >
                <FastImage
                  source={require('@images/user-profile/ThunderCircle.webp')}
                  style={{
                    height: 32,
                    width: 32,
                  }}
                />
                <View
                  style={{
                    gap: 8,
                  }}
                >
                  <StyledText variant="b2-b">Compliment</StyledText>
                  <StyledText
                    variant="b2-m"
                    style={{
                      color: colors._newColors.typography.onyx,
                    }}
                  >
                    5 per week
                  </StyledText>
                </View>
              </View>
            </View>
            <View
              style={{
                flexDirection: 'row',
                padding: 8,
                flex: 1,
                borderRadius: 12,
                gap: 8,
                alignItems: 'center',
                backgroundColor: colors._newColors.monoVariants.chillGrey_1,
              }}
            >
              <FastImage
                source={require('@images/user-profile/2xMeme.webp')}
                style={{
                  height: 32,
                  width: 32,
                }}
              />
              <StyledText variant="b2-b">2x Memes everyday</StyledText>
            </View>
          </View>
        </Show>
        <Show when={hasPremium}>
          <View
            style={{
              width: '100%',
              height: 1.2,
              backgroundColor: colors._newColors.background.arcticBlue,
              marginVertical: 12,
            }}
          />
        </Show>
        <Show when={hasPremium}>
          <View
            style={{
              flexDirection: 'row',
              backgroundColor:
                haslifetime || type === 'PAUSE'
                  ? colors._newColors.monoVariants.chillGrey_1
                  : colors._newColors.greenShades.matchRecCard,
              borderRadius: 8,
              padding: 12,
              gap: 8,
              borderWidth: 1.2,
              borderColor:
                haslifetime || type === 'PAUSE'
                  ? colors._newColors.monoVariants.chillGrey_2
                  : colors._newColors.greenShades.matchRecCard,
              marginBottom: 12,
            }}
          >
            <InfoIcon
              color={
                haslifetime || type === 'PAUSE'
                  ? colors._newColors.semantics.cinnamonRed
                  : colors._newColors.greenShades.gShadesGreen_3
              }
            />
            <StyledText
              style={{
                flex: 1,
                color:
                  haslifetime || type === 'PAUSE'
                    ? colors._newColors.semantics.cinnamonRed
                    : colors._newColors.greenShades.gShadesGreen_3,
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
        <View
          style={{
            width: '100%',
          }}
        >
          <BaseButton label={buttonLabel} onPress={onPressButton} />
        </View>
        {type === 'PAUSE' ? (
          <View
            style={{
              alignContent: 'center',
            }}
          >
            <TextButton
              icon={<ArrowIcon color={colors._newColors.primary.yaleBlue} />}
              label={`I don't want to pause my account`}
              onPress={onPressText}
            />
          </View>
        ) : null}
      </View>
    </>
  );
};

export default PurchaseInfoModal;
