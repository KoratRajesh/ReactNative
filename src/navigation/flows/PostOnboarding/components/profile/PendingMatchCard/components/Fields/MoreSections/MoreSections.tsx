import { View } from 'react-native';
import { Props } from './types';
import { colors, getZodiacIcon } from '@foundation';
import FastImage from '@d11/react-native-fast-image';
import styles from './styles';
import { Show, StyledText } from '@components';
import { useFetchInitData } from '@hooks';
const assetsMap = {
  datingIntentions: {
    blue: require('@images/user-profile-edit-screen/dating-intention.webp'),
    green: require('@images/match-recommendation-screen/dating-intention-green.webp'),
  },
  religiousBelief: {
    blue: require('@images/user-profile-edit-screen/religious-beliefs.webp'),
    green: require('@images/match-recommendation-screen/religious-beliefs-green.webp'),
  },
  height: {
    blue: require('@images/user-profile-edit-screen/height.webp'),
    green: require('@images/match-recommendation-screen/height-green.webp'),
  },
  drinkingHabit: {
    blue: require('@images/user-profile-edit-screen/drinking.webp'),
    green: require('@images/match-recommendation-screen/drinking-green.webp'),
  },
  smokingHabit: {
    blue: require('@images/user-profile-edit-screen/smoking.webp'),
    green: require('@images/match-recommendation-screen/smoking-green.webp'),
  },
  sunsign: {
    blue: require('@images/user-profile-edit-screen/smoking.webp'),
    green: require('@images/match-recommendation-screen/smoking-green.webp'),
  },
};
const MoreSections = ({ moreSections, variant, likeSectionButton }: Props) => {
  const sections = Object.entries(moreSections || {}).filter(
    ([, value]) => value
  );
  const backgroundStyles = {
    backgroundColor:
      variant == 'blue' ? colors.common.white : colors.greenShades.matchRecCard,
  };
  const { data } = useFetchInitData({
    select: (data) => data.datingIntentionChoicesWithDescription,
  });
  const findDatingIntentionsByTitle = (title) => {
    return data?.find((item) => item.title === title)?.description ?? '';
  };

  const renderItem = ({ item }) => {
    if (item[0] === 'datingIntentions') {
      return (
        <View
          key={item[0]}
          style={[styles.datingIntentionsWrapper, backgroundStyles]}
        >
          <FastImage
            source={assetsMap[item[0]]?.[variant]}
            style={styles.icon}
          />
          <View style={{ rowGap: 4, flex: 1 }}>
            <StyledText style={styles.titleWrapper} variant="b1-m">
              {item[1]}
            </StyledText>
            <StyledText style={styles.descriptionWrapper} variant="b2-m">
              {findDatingIntentionsByTitle(item[1])}
            </StyledText>
          </View>
          <Show when={!!likeSectionButton}>
            <View>{likeSectionButton?.(item[0], false)}</View>
          </Show>
        </View>
      );
    }

    const isZodiac = item[0] === 'sunsign';
    const iconUrl = getZodiacIcon(item[1], variant);
    const icon = assetsMap[item[0]]?.[variant];

    return (
      <View key={item[0]} style={[styles.renderItemWrapper, backgroundStyles]}>
        <FastImage
          source={isZodiac ? { uri: iconUrl } : icon}
          style={styles.icon}
        />
        <StyledText>{item[1]}</StyledText>
        <Show when={!!likeSectionButton}>
          <View>{likeSectionButton?.(item[0], true)}</View>
        </Show>
      </View>
    );
  };
  return (
    <View
      style={{
        flexWrap: 'wrap',
        flex: 1,
        flexDirection: 'row',
        gap: 16,
      }}
    >
      {sections.map((section) => {
        return renderItem({ item: section });
      })}
    </View>
  );
};

export default MoreSections;
