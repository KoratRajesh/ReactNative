import { Pressable, View } from 'react-native';
import {
  ForwardIcon,
  OutlinedText,
  PrimaryButton,
  ShareIcon,
  Show,
  StyledText,
} from '@components';
import { Props } from './types';
import styles from './styles';
import { colors } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';
import { useFetchFcLeaderboardData } from '@hooks';

const COLORS = ['#FFFFFF', '#FFFAD6'];

const YoureAtTopView = ({
  forModal,
  openLeaderboard,
  openShareRankCard,
}: Props) => {
  const { data: leaderboardData } = useFetchFcLeaderboardData({
    select: (data) => ({
      ugcStats: data.data.ugcStats,
      top3Cards: data.data.top3Cards,
    }),
  });
  const myRank = leaderboardData?.ugcStats.rank ?? 0;
  const handleName = leaderboardData?.ugcStats.name ?? '';
  const profileImage = leaderboardData?.ugcStats.profileImage ?? '';
  const heading = leaderboardData?.top3Cards[myRank].heading;
  const para1 = leaderboardData?.top3Cards[myRank].para1;
  const badgeBgUrl = leaderboardData?.top3Cards[myRank].badgeBgUrl;
  const buttonTitle = leaderboardData?.top3Cards[myRank].banner;

  // const queryClient = useQueryClient();
  // const routeAndHideModal = () => {
  //   queryClient.setQueryData(QueryKeyGenerator.UgcLeaderboardTopRank(), () => {
  //     return {
  //       showModal: false,
  //     };
  //   });
  //   if (openLeaderboard) openLeaderboard();
  // };

  return (
    <View style={styles.modalWrapper}>
      <LinearGradient colors={COLORS} style={styles.bgGradient} />
      <OutlinedText style={styles.titleText} variant="h2-pro">
        {heading}
      </OutlinedText>
      <View style={styles.userInfoWrap}>
        <View style={styles.creatorAvtar}>
          <FastImage
            resizeMode="contain"
            source={{ uri: badgeBgUrl ?? '' }}
            style={styles.creatorImageFrame}
          />
          <FastImage
            resizeMode="cover"
            source={{ uri: profileImage ?? '' }}
            style={styles.creatorPhoto}
          />
          {/* <View
            style={{
              backgroundColor: colors.common.black,
              paddingHorizontal: 4,
              paddingVertical: 5,
              borderRadius: 10,
              position: 'absolute',
              bottom: -10,
            }}
          >
            <StyledText style={{ color: colors.common.white }}>
              April’25
            </StyledText>
          </View> */}
        </View>
        <View style={styles.userHandleWrap}>
          <StyledText style={styles.userHandle} variant="h4">
            {handleName}
          </StyledText>
          <FastImage
            source={require('@images/profile-verification-screen/blue-tick.webp')}
            style={styles.handleVerifiedIcon}
          />
        </View>
        <StyledText style={styles.rankInfoText}>{para1}</StyledText>
      </View>
      <PrimaryButton
        label={buttonTitle ?? ''} //"Check leaderboard"
        size={forModal ? 'lg' : 'xl'}
        icon={
          <ShareIcon color={colors.common.white} size={16} strokeWidth={2.4} />
        }
        onPress={openLeaderboard}
      />
      <Show when={forModal}>
        <Pressable style={styles.checkLeaderboard} onPress={openShareRankCard}>
          <StyledText style={styles.checkLeaderboardText} variant="b2-m">
            Check leaderboard
          </StyledText>
          <ForwardIcon color={colors.primary.yaleBlue} size={12} />
        </Pressable>
      </Show>
    </View>
  );
};

export default YoureAtTopView;
