import {
  BaseButton,
  CircularProgress,
  FloatingButton,
  PlusIcon,
  ShareIcon,
  Show,
  StyledText,
} from '@components';
import FastImage from 'react-native-fast-image';
import { View } from 'react-native';

import styles from './styles';
import { useFetchReferralCard } from '@hooks';
import type { Props } from './types';
import { colors } from '@foundation';
// import { ProgressRing } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components';
// import { InviteCountRing } from './components';

// const URL_MALE =
//   'https://vormir.schmooze.tech/app-assets/other/male-rectangle.jpeg';
// const URL_FEMALE =
//   'https://vormir.schmooze.tech/app-assets/other/female-profile.jpeg';

const ReferralCard = ({ variant, onPressInvite }: Props) => {
  const backgroundStyles = {
    backgroundColor: variant === 'white' ? colors.white : colors.paleBlue,
  };

  const { data } = useFetchReferralCard();

  if (!data) return null;

  return (
    <View style={[styles.wrapper, backgroundStyles]}>
      <View style={styles.topContainer}>
        <FastImage
          resizeMode="contain"
          source={require('@images/common/referFriends.webp')}
          style={styles.logo}
        />
        <View style={styles.titleTextContainer}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}
          >
            <StyledText variant="h4">{data.title}</StyledText>
            <Show
              when={
                data.progressBarDetails.invitedCount >=
                data.progressBarDetails.maxCount
              }
            >
              <FloatingButton
                colorVariant="gradient"
                hasShadow={false}
                icon={<PlusIcon color={colors.white} />}
                size="xs"
                onPress={onPressInvite}
              />
            </Show>
          </View>
          <StyledText style={styles.title} variant="b2-m">
            {data.body}
          </StyledText>
        </View>
      </View>

      <Show
        when={
          data.progressBarDetails.invitedCount <
          data.progressBarDetails.maxCount
        }
      >
        <View style={styles.buttonContainer}>
          <CircularProgress
            availableItems={`${data.progressBarDetails.invitedCount}/${data.progressBarDetails.maxCount}`}
            emptyColor={'#b6ddf7'}
            fill={colors.blueL5}
            fontSize={12}
            size={40}
            strokeWidth={4}
            percentage={
              data.progressBarDetails.invitedCount === 0
                ? 4
                : (data.progressBarDetails.invitedCount /
                    data.progressBarDetails.maxCount) *
                  100
            }
          />
          <View
            style={{
              flex: 1,
            }}
          >
            <BaseButton
              icon={<ShareIcon />}
              label={data.ctaText}
              size={'sm'}
              onPress={onPressInvite}
            />
          </View>
        </View>
      </Show>
    </View>
  );
};

export default ReferralCard;
