import {
  BackWithShaftIcon,
  ForwardIcon,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useFetchInitData } from '@hooks';

import { FlatList, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { Props } from './types';

const DeleteReasonsScreen = ({ navigation }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const { data: deleteReasons } = useFetchInitData({
    select: (data) => data.deleteProfileWithUrls,
  });
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[14]),
    flex: 1,
    paddingHorizontal: 20,
  };

  const navigationRoutes = {
    'Found someone on Schmooze': 'Bugs',
    'I want a fresh start': 'FreshStart',
    'I need a break': 'NeedABreak',
    'My matches are not responding': 'MatchesNotResponding',
    "I didn't get good matches": 'NoGoodMatches',
    "I didn't like the memes": 'NoGoodMemes',
    'Facing nasty bugs': 'Bugs',
    Others: 'Others',
  };

  const renderItem = ({ item }) => {
    return (
      <Pressable
        style={styles.itemWrapper}
        onPress={() => {
          navigation.navigate(navigationRoutes[item.text], {
            type: 'MEMES',
          });
          // if(item === '')
        }}
      >
        <FastImage
          style={styles.imageWrapper}
          source={{
            uri: item.url,
          }}
        />
        <StyledText
          style={{
            flex: 1,
          }}
        >
          {item.text}
        </StyledText>

        <ForwardIcon color={colors.blueTypo} />
      </Pressable>
    );
  };
  return (
    <ScreenFrame>
      <View style={wrapperStyle}>
        <View style={styles.header}>
          <TopNavIconButton
            colorScheme="white"
            size="md"
            icon={
              <BackWithShaftIcon color={colors.tfBlue} size={dimensions[4]} />
            }
            onPress={() => {
              navigation.goBack();
            }}
          />
          <OutlinedText>Delete account</OutlinedText>
        </View>
        <FlatList
          data={deleteReasons}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </ScreenFrame>
  );
};

export default DeleteReasonsScreen;
