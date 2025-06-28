import { FlatList, View } from 'react-native';
import styles from './styles';
import { Chip, DisableIcon, RightIcon, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { useEffect, useState } from 'react';
import { ScoreCheckListTile } from '..';
import { colors } from '@foundation';
import { ScoreCheckListProps } from '../../types';
import { Props } from './types';

const options = ['Do’s', 'Dont’s'];

const dos: ScoreCheckListProps[] = [
  {
    color: colors.semantics.aquaGreen,
    score: '+10',
    infoText:
      'Swipe 10+ memes daily to help us learn your vibe for better matches',
  },
  {
    color: colors.semantics.aquaGreen,
    score: '+10',
    infoText: 'Don’t swipe memes in a rush. React  honestly!',
  },
  {
    color: colors.semantics.aquaGreen,
    score: '+10',
    infoText: 'Verify your profile to build trust and stand out from the rest',
  },
  {
    color: colors.semantics.aquaGreen,
    score: '+10',
    infoText: 'Having clear face photos get 10x more matches.',
  },
];
const donts: ScoreCheckListProps[] = [
  {
    color: colors.semantics.cinnamonRed,
    score: '-10',
    infoText:
      'Don’t swipe memes in a rush. swiping too quickly will affect your match quality',
  },
  {
    color: colors.semantics.cinnamonRed,
    score: '-10',
    infoText:
      'Be respectful. Sharing inappropriate messages can get you banned.',
  },
  {
    color: colors.semantics.cinnamonRed,
    score: '-10',
    infoText:
      'Wide match age preference gaps = weak matches. Set age near your age for safer matches.',
  },
];

const DosDontsBottomSheet = ({ showDos }: Props) => {
  const [selectedIndex, setSelectedIndex] = useState(showDos ? 0 : 1);
  const data = selectedIndex === 0 ? dos : donts;
  const image =
    selectedIndex === 0
      ? require('@images/behaviour-score/dos.webp')
      : require('@images/behaviour-score/dont.webp');
  const title =
    selectedIndex === 0
      ? `Gain points by following below steps`
      : `Avoid these behavior`;

  useEffect(() => {
    console.log('Behaviour score: Do’s & Dont’s Appeared');
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.BehaviourScore,
    //   eventName: 'Do’s & Dont’s Appeared',
    //   properties: {
    //     section: showDos ? 'DO' : 'Dont’s',
    //   },
    // });
  }, []);

  const renderItem = ({ item }: { item: ScoreCheckListProps }) => {
    return (
      <ScoreCheckListTile
        color={item.color}
        infoText={item.infoText}
        score={item.score}
        infoTextArray={item.infoTextArray}
      />
    );
  };

  const renderTags = options.map((value, index) => {
    const isSelected = selectedIndex === index;
    const iconColor = isSelected
      ? colors.greenShades.gShadesGreen_4
      : colors.primary.blueShadesBlue_4;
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
          isSelected={isSelected}
          label={value}
          onPress={() => setSelectedIndex(index)}
        />
      </View>
    );
  });

  return (
    <View style={styles.wrapper}>
      <View style={styles.insideWrapper}>
        <View style={styles.chipSelection}>{renderTags}</View>
        <View style={styles.infoWrapper}>
          <FastImage source={image} style={styles.image} />
          <StyledText style={styles.title} variant="h3">
            {title}
          </StyledText>
        </View>
        <FlatList
          contentContainerStyle={styles.listWrapper}
          data={data}
          renderItem={renderItem}
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
};

export default DosDontsBottomSheet;
