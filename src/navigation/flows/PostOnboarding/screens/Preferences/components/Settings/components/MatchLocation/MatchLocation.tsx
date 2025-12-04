import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, View } from 'react-native';
import { ArrowIcon, FlightIcon, StyledText } from '@components';
import styles from './styles';
import { colors } from '@foundation';
import FastImage from '@d11/react-native-fast-image';

const MatchLocationCard = ({
  title,
  onPress,
}: {
  title?: string;
  onPress: () => void;
}) => {
  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <View style={styles.nudgeWrapper}>
        <LinearGradient
          colors={['#093B5D', '#03253A']}
          style={styles.gradientBg}
        />
        <View style={styles.nudgeTextWrap}>
          <FlightIcon />
          <StyledText style={styles.nudgeText} variant="c1-m">
            MATCH FROM ANYWHERE
          </StyledText>
        </View>
      </View>
      <View style={styles.insideWrap}>
        <View style={styles.headerInfo}>
          <View style={styles.matchLocationHeader}>
            <FastImage
              source={require('@images/common/match-location.webp')}
              style={styles.locationIcon}
            />
            <StyledText variant="h4">Match location</StyledText>
          </View>
          <View style={styles.locationWrap}>
            <StyledText style={styles.locationName}>Bangalore</StyledText>
            <ArrowIcon color={colors.primary.yaleBlue} />
          </View>
        </View>
        <StyledText variant="b2-m">
          {title || `Change your location to find matches from other places`}
        </StyledText>
      </View>
    </Pressable>
  );
};

export default MatchLocationCard;
