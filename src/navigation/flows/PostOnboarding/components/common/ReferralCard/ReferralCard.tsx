import {
  BaseButton,
  CircularProgress,
  ProgressBar,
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
          source={require('@images/common/referFriends.webp')}
          style={styles.logo}
        />
        <View style={styles.titleTextContainer}>
          <StyledText variant="h4">{data.title}</StyledText>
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
        <View
          style={[
            styles.progressBarWrapper,
            {
              backgroundColor:
                variant == 'blue' ? colors.blueL3 : colors.chillGrey2,
            },
          ]}
        >
          <View style={{ flex: 1 }}>
            <ProgressBar
              borderColor={colors.transparent}
              color={colors.steelBlue}
              variant="sm"
              progress={
                data.progressBarDetails.invitedCount == 0
                  ? 10
                  : (data.progressBarDetails.invitedCount /
                      data.progressBarDetails.maxCount) *
                    100
              }
            />
          </View>
          <StyledText variant="b2-m">
            {data.progressBarDetails.invitedCount}/
            {data.progressBarDetails.maxCount}
          </StyledText>
        </View>
      </Show>
      <Show
        when={
          data.progressBarDetails.invitedCount <
          data.progressBarDetails.maxCount
        }
      >
        <View style={styles.buttonContainer}>
          <CircularProgress availableItems={11} percentage={75} />
          <BaseButton
            icon={<ShareIcon />}
            label={data.ctaText}
            size={'md'}
            onPress={onPressInvite}
          />
        </View>
      </Show>
    </View>
  );
};

export default ReferralCard;
