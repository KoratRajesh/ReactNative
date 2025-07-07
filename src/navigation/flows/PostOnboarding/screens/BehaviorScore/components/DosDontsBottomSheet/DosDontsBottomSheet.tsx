import { FlatList, View } from 'react-native';
import styles from './styles';
import { Chip, DisableIcon, RightIcon, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { useEffect, useState } from 'react';
import { ScoreCheckListTile } from '..';
import { colors } from '@foundation';
import { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import { useBehaviourScore } from '@hooks';
import { DosAndDontItem } from '@api/v2/users/behaviourScore/types';

const options = ['Do’s', 'Dont’s'];
const DosDontsBottomSheet = ({ showDos }: Props) => {
  const { data: behaviourScoreData } = useBehaviourScore();
  const [selectedIndex, setSelectedIndex] = useState(showDos ? 0 : 1);
  const data =
    selectedIndex === 0
      ? behaviourScoreData?.dosAndDonts?.dos ?? []
      : behaviourScoreData?.dosAndDonts?.donts ?? [];

  const image =
    selectedIndex === 0
      ? require('@images/behaviour-score/dos.webp')
      : require('@images/behaviour-score/dont.webp');

  const scoreColor =
    selectedIndex === 0
      ? colors.semantics.aquaGreen
      : colors.semantics.cinnamonRed;

  const title =
    selectedIndex === 0
      ? `Gain points by following below steps`
      : `Avoid these behavior`;

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.BehaviourScore,
      eventName: 'Do’s & Dont’s Appeared',
      properties: {
        section: showDos ? 'DO' : 'Don’t',
      },
    });
  }, [showDos]);

  const renderItem = ({ item }: { item: DosAndDontItem }) => {
    return (
      <ScoreCheckListTile
        color={scoreColor}
        infoText={item.title}
        score={item.value}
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
