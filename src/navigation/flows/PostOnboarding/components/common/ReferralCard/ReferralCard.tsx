import {
  BaseButton,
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

const URL_MALE =
  'https://res.cloudinary.com/schmooze/image/upload/v1693912021/app-assets/Rectangle_5686_wv496n.jpg';
const URL_FEMALE =
  'https://res.cloudinary.com/schmooze/image/upload/v1693912023/app-assets/IMG20221009154256_rf5aix.jpg';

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
      <View style={styles.buttonContainer}>
        <BaseButton
          icon={<ShareIcon />}
          label="Invite Friends"
          onPress={onPressInvite}
        />
        <Show
          when={
            data.progressBarDetails.invitedCount <
            data.progressBarDetails.maxCount
          }
        >
          <View style={styles.countContainer}>
            <View style={{ flexDirection: 'row' }}>
              <FastImage
                source={{ uri: URL_MALE }}
                style={[
                  styles.avatar,
                  {
                    position: 'relative',
                    left: 7,
                    borderColor:
                      variant == 'blue' ? colors.paleBlue : colors.white,
                  },
                ]}
              />
              <FastImage
                source={{ uri: URL_FEMALE }}
                style={[
                  styles.avatar,
                  {
                    borderColor:
                      variant == 'blue' ? colors.paleBlue : colors.white,
                  },
                ]}
              />
            </View>
            <StyledText variant="c1-m">
              {data.premiumBoughtUserCount}+ schmoozers won rewards today
            </StyledText>
          </View>
        </Show>
      </View>
    </View>
  );
};

export default ReferralCard;
