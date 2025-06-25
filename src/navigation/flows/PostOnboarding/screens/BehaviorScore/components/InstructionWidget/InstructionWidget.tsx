import { StyledText } from '@components';
import FastImage, { Source } from '@d11/react-native-fast-image';
import { colors, dimensions } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import { TouchableOpacity, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import { PostOnboardingNavigationProp } from '@navigation/flows/PostOnboarding/types';
import LottieView from 'lottie-react-native';
import styles from './styles';

type InstructionWidgetProps = {
  heading: string;
  items: item[];
};
type item = {
  title: string;
  description: string;
  icon: Source;
};
const InstructionWidget = ({ heading, items }: InstructionWidgetProps) => {
  const navigation = useNavigation<PostOnboardingNavigationProp>();

  const navigateToProfileEdit = () => {
    //TOOD: rajesh handle navigation here
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: {},
    });
  };

  return (
    <View style={styles.container}>
      <LottieView
        autoPlay
        loop
        source={require('@assets/lottie/behaviour-score/boost-score.json')}
        style={styles.lottieAnimation}
      />
      <LinearGradient
        colors={['#0D3B5C', '#0E5E91']}
        end={{ x: 0, y: 0 }}
        start={{ x: 0, y: 1 }}
        style={styles.linearGradient}
      >
        <StyledText style={styles.heading} variant="h4">
          {heading}
        </StyledText>
        {items?.map((item, index) => {
          if (!item) {
            return null;
          }
          return (
            <View
              key={index + item.title}
              style={[
                styles.itemContainer,
                {
                  borderBottomWidth: index < items.length - 1 ? 1 : 0,
                  borderBottomColor: colors.divider.dividerWhiteDiv,
                },
              ]}
            >
              <View style={styles.itemContent}>
                <FastImage
                  resizeMode="contain"
                  source={item.icon}
                  style={styles.itemIcon}
                />
                <StyledText style={styles.itemTitle} variant="b1-m">
                  {item.title}
                </StyledText>
                <StyledText style={styles.itemDescription} variant="b2-m">
                  {item.description}
                </StyledText>
              </View>
              <TouchableOpacity
                hitSlop={dimensions[4]}
                onPress={navigateToProfileEdit}
              >
                <Svg fill="none" style={styles.arrowSvg} viewBox="0 0 24 24">
                  <Path
                    d="M9 18L15 12L9 6"
                    stroke={colors.background.tidalGreen}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                </Svg>
              </TouchableOpacity>
            </View>
          );
        })}
      </LinearGradient>
    </View>
  );
};

export default InstructionWidget;
