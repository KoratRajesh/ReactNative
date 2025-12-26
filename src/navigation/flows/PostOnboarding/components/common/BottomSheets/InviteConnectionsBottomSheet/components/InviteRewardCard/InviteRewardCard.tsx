import { StyledText } from '@components';
import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import styles from './styles';
import { useFetchReferralCard } from '@hooks';

const InviteRewardCard = () => {
  const { data } = useFetchReferralCard();
  const title = data?.bottomSheetTitle ?? '';
  const isEligible = data?.isEligible ?? false;

  return (
    <View style={styles.wrapper}>
      <FastImage
        resizeMode="contain"
        source={{ uri: data?.bottomSheetGift }}
        style={isEligible ? styles.icon1 : styles.icon2}
      />
      <View style={styles.textWrapper}>
        {title.length > 0 ? (
          <StyledText variant="h4">{title}</StyledText>
        ) : null}
        <StyledText style={styles.infoText} variant="b2-m">
          {data?.bottomSheetSubtitle ?? ''}
        </StyledText>
      </View>
    </View>
  );
};

export default InviteRewardCard;
