import { BaseButton, ProgressBar, ShareIcon, StyledText } from '@components';
import FastImage from 'react-native-fast-image';
import { View } from 'react-native';

import styles from './styles';
import { useFetchInitData } from '@hooks';
import type { Props } from './types';
import { colors } from '@foundation';

const URL_MALE =
  'https://res.cloudinary.com/schmooze/image/upload/v1693912021/app-assets/Rectangle_5686_wv496n.jpg';
const URL_FEMALE =
  'https://res.cloudinary.com/schmooze/image/upload/v1693912023/app-assets/IMG20221009154256_rf5aix.jpg';

const invitedFriendsNum = [0, 1, 2];
const randomCount = Math.floor(Math.random() * invitedFriendsNum.length);
const total = invitedFriendsNum.length - 1;

const ReferralCard = ({ variant, onPressInvite }: Props) => {
  const backgroundStyles = {
    backgroundColor: variant === 'white' ? colors.white : colors.paleBlue,
  };

  const { data: premiumBoughtUserCount } = useFetchInitData({
    select: (state) => state.premiumBoughtUserCount,
  });

  return (
    <View style={[styles.wrapper, backgroundStyles]}>
      <View style={styles.topContainer}>
        <FastImage
          source={require('@images/common/referFriends.webp')}
          style={styles.logo}
        />
        <View style={styles.titleTextContainer}>
          <StyledText variant="h4">Get Free Premium</StyledText>
          <StyledText style={styles.title} variant="b2-m">
            Invite 2 friends and get free premium once they join Schmooze
          </StyledText>
        </View>
      </View>
      <View style={styles.progressBarWrapper}>
        <View style={{ flex: 1 }}>
          <ProgressBar
            borderColor={colors.transparent}
            color={colors.steelBlue}
            progress={
              invitedFriendsNum[randomCount] == 0
                ? 10
                : (invitedFriendsNum[randomCount] / total) * 100
            }
          />
        </View>
        <StyledText>{invitedFriendsNum[randomCount]}/2</StyledText>
      </View>
      <View style={styles.buttonContainer}>
        <BaseButton
          icon={<ShareIcon />}
          label="Invite Friends"
          onPress={onPressInvite}
        />
        <View style={styles.countContainer}>
          <View style={{ flexDirection: 'row' }}>
            <FastImage
              source={{ uri: URL_MALE }}
              style={[
                styles.avatar,
                {
                  position: 'relative',
                  left: 7,
                },
              ]}
            />
            <FastImage source={{ uri: URL_FEMALE }} style={styles.avatar} />
          </View>
          <StyledText variant="c1">
            {premiumBoughtUserCount}+ schmoozers won premium today
          </StyledText>
        </View>
      </View>
    </View>
  );
};

export default ReferralCard;
