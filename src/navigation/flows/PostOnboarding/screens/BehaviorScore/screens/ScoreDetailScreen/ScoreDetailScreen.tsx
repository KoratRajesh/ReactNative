import { Props } from './types';
import { Pressable, View } from 'react-native';
import {
  BackWithShaftIcon,
  BottomSheet,
  BottomSheetRef,
  Chip,
  DisableIcon,
  ForwardIcon,
  OutlinedText,
  RightIcon,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions } from '@foundation';
import { FlatList, ScrollView } from 'react-native-gesture-handler';
import { ScoreCheckListProps } from '../../types';
import {
  DosDontsBottomSheet,
  GradientProgressRing,
  ScoreCheckListTile,
} from '../../components';
import FastImage from '@d11/react-native-fast-image';
import { useRef, useState } from 'react';
import InstructionWidget from '../../components/InstructionWidget';
import { LinearGradient } from 'expo-linear-gradient';

const list: ScoreCheckListProps[] = [
  {
    color: colors.semantics.cinnamonRed,
    score: '-10',
    infoText:
      'Swipe 10+ memes daily to help us learn your vibe for better matches',
  },
  {
    color: colors.semantics.aquaGreen,
    score: '5/10',
    infoText: 'Complete your profile to get more likes than usual',
  },
  {
    color: colors.semantics.aquaGreen,
    score: '6/10',
    infoText: 'Clear face photos = 10x higher matches. Upload now!',
  },
  {
    color: colors.semantics.cinnamonRed,
    score: '-10',
    infoText:
      'Swipe 10+ memes daily to help us learn your vibe for better matches',
  },
  {
    color: colors.semantics.aquaGreen,
    score: '5/10',
    infoText: 'Complete your profile to get more likes than usual',
  },
  {
    color: colors.semantics.aquaGreen,
    score: '6/10',
    infoText: 'Clear face photos = 10x higher matches. Upload now!',
  },
];

const ScoreDetailScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };
  const dosDontsBottomSheetRef = useRef<BottomSheetRef>(null);
  const [showPros, setShowPros] = useState(true);

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) navigation.goBack();
  };

  const onPressSeeAll = () => {
    navigation.navigate('BehaviorScore', { screen: 'RecentScoreImpact' });
  };

  const renderItem = ({ item }: { item: ScoreCheckListProps }) => {
    return (
      <ScoreCheckListTile
        color={item.color}
        infoText={item.infoText}
        score={item.score}
        varient="white"
      />
    );
  };

  const openDosDontSheet = (isDos: boolean) => {
    setShowPros(isDos);
    dosDontsBottomSheetRef.current?.present();
  };

  const options = ['Do’s', 'Dont’s'];
  const renderTags = options.map((value, index) => {
    const iconColor =
      index === 0 ? colors.semantics.aquaGreen : colors.semantics.cinnamonRed;
    const icon =
      index === 0 ? (
        <RightIcon color={iconColor} size={16} />
      ) : (
        <DisableIcon color={iconColor} size={16} />
      );
    return (
      <View key={value}>
        <Chip
          colorScheme="green"
          icon={icon}
          iconColor={iconColor}
          iconPosition="left"
          isSelected={false}
          label={value}
          onPress={() => openDosDontSheet(index === 0)}
        />
      </View>
    );
  });

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={[styles.header, wrapperStyle]}>
          <TopNavIconButton
            icon={
              <BackWithShaftIcon
                color={colors.primary.yaleBlue}
                size={dimensions[5]}
              />
            }
            onPress={navigateToPrevScreen}
          />
          <OutlinedText shadowVariant="sm" variant="h2-pro">
            Score detail
          </OutlinedText>
        </View>
        <ScrollView
          contentContainerStyle={styles.contentContainerStyle}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerInfoWrap}>
            <View style={styles.headerInfoInside}>
              <ProgressView />
              <View>
                <StyledText style={styles.headerInfoTitle} variant="h3">
                  Close to Red flag vibe
                </StyledText>
                <StyledText variant="b2-m">
                  Lower score will affect your matches
                </StyledText>
              </View>
            </View>
            <View style={styles.chipSelection}>{renderTags}</View>
          </View>
          <View style={{ paddingHorizontal: dimensions[5], flex: 1 }}>
            <InstructionWidget
              heading={'Boost your score now'}
              items={[
                {
                  title: 'Swipe a few memes now',
                  icon: require('@assets/images/behaviour-score/meter.webp'),
                  description: '+10',
                },
                {
                  title: 'Swipe a few memes now',
                  icon: require('@assets/images/behaviour-score/meter.webp'),
                  description: '+10',
                },
                {
                  title: 'Swipe a few memes now',
                  icon: require('@assets/images/behaviour-score/meter.webp'),
                  description: '+10',
                },
              ]}
            />
          </View>
          <View style={styles.recentImpactWrap}>
            <View style={styles.recentImpact}>
              <FastImage
                source={require('@images/behaviour-score/recent-score.webp')}
                style={styles.recentIcon}
              />
              <StyledText variant="h4">Recent score impact</StyledText>
            </View>
            <FlatList
              contentContainerStyle={styles.listWrapper}
              data={list}
              renderItem={renderItem}
              showsVerticalScrollIndicator={false}
            />
            <Pressable style={styles.seeAllButtonWrap} onPress={onPressSeeAll}>
              <StyledText style={styles.seeAllText} variant="b2-m">
                See all
              </StyledText>
              <ForwardIcon color={colors.primary.yaleBlue} size={12} />
            </Pressable>
          </View>
        </ScrollView>
      </View>
      <BottomSheet ref={dosDontsBottomSheetRef}>
        <DosDontsBottomSheet showPros={showPros} />
      </BottomSheet>
    </ScreenFrame>
  );
};

const ProgressView = () => {
  const progress = 64;
  return (
    <View style={styles.progressWrapper}>
      <LinearGradient
        colors={['#0D3B5C', '#0E5E91']}
        style={styles.progressBg}
      />
      <GradientProgressRing
        color={colors.greenShades.gShadesGreen_1}
        completePercent={progress}
      />
      <View style={styles.progressText}>
        <OutlinedText variant="h1-pro">{progress}</OutlinedText>
      </View>
    </View>
  );
};

export default ScoreDetailScreen;
