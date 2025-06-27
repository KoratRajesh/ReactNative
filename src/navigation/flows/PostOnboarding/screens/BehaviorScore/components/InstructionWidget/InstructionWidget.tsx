import { ArrowIcon, StyledText } from '@components';
import FastImage, { Source } from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { PostOnboardingNavigationProp } from '@navigation/flows/PostOnboarding/types';
import LottieView from 'lottie-react-native';
import styles from './styles';
import { FlatList } from 'react-native-gesture-handler';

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
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: {},
    });
  };

  const renderItem = ({ item, index }: { item: item; index: number }) => {
    return (
      <>
        <Pressable
          key={index + item.title}
          style={styles.itemContainer}
          onPress={navigateToProfileEdit}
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
            <View style={styles.pipe} />
            <StyledText style={styles.itemDescription} variant="b2-m">
              {item.description}
            </StyledText>
          </View>
          <ArrowIcon color={colors.background.tidalGreen} />
        </Pressable>
        <View style={styles.divider} />
      </>
    );
  };

  return (
    <View style={styles.wrapper}>
      <LottieView
        autoPlay
        loop
        source={require('@assets/lottie/behaviour-score/boost-score.json')}
        style={styles.lottieAnimation}
      />
      <View style={styles.container}>
        <LinearGradient
          colors={['#0E5E91', '#0D3B5C']}
          style={styles.linearGradient}
        />
        <StyledText style={styles.heading} variant="h4">
          {heading}
        </StyledText>
        <FlatList
          contentContainerStyle={styles.listWrapper}
          data={items}
          renderItem={renderItem}
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
};

export default InstructionWidget;
