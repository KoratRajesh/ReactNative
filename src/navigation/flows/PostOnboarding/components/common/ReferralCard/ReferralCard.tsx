import { Divider, StyledText } from '@components';
import FastImage from 'react-native-fast-image';
import { Pressable, View } from 'react-native';

import styles from './styles';
import { useFetchReferralCard } from '@hooks';
import type { Props } from './types';
import { newColors } from '@foundation';

const ReferralCard = ({ onPressInvite }: Props) => {
  const { data } = useFetchReferralCard();

  if (!data) return null;

  return (
    <View style={styles.wrapper}>
      <FastImage
        resizeMode="contain"
        source={require('@images/user-profile/plane.webp')}
        style={{
          height: 40,
          width: 52,
          position: 'absolute',
          top: -6,
          right: -2,
        }}
      />
      <View style={styles.innerWrapper}>
        <FastImage
          resizeMode="contain"
          source={require('@images/user-profile/youhomey.webp')}
          style={styles.homieImage}
        />
        <View style={styles.titleTextContainer}>
          <StyledText variant="h4">{data.title}</StyledText>

          <StyledText style={styles.title} variant="b2-m">
            {data.body}
          </StyledText>
        </View>
      </View>
      <Divider color={newColors.divider.dividerWhiteDiv} />
      <Pressable style={styles.footer} onPress={onPressInvite}>
        <FastImage
          resizeMode="contain"
          source={require('@images/invite-crush/mail-invite.webp')}
          style={styles.icon}
        />
        <StyledText style={{ color: newColors.primary.primaryYaleBlue }}>
          Invite Friends{' '}
          {`(${data.progressBarDetails.invitedCount}/${data.progressBarDetails.maxCount})`}
        </StyledText>
      </Pressable>
    </View>
  );
};

export default ReferralCard;
