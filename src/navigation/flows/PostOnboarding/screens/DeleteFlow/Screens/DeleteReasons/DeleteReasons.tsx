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
import { AnalyticsManager, EventEnum } from '@managers';

import { FlatList, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { Props } from './types';

const DeleteReasonsScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const { data: deleteReasons } = useFetchInitData({
    select: (data) => data.deleteProfileWithUrls,
  });
  const wrapperStyle = {
    // paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[14]),
    flex: 1,
    // paddingHorizontal: 20,
  };

  const renderItem = ({
    item,
  }: {
    item: {
      url: string;
      text: string;
    };
  }) => {
    return (
      <Pressable
        style={styles.itemWrapper}
        onPress={() => {
          AnalyticsManager.logEvent({
            eventType: EventEnum.DeleteAccountScreen,
            eventName: 'Reason of Deletion Selected',
            properties: {
              reason_of_delete: item.text,
            },
          });
          console.log(item.text);
          switch (item.text) {
            case 'Found someone on Schmooze':
              navigation.navigate('FoundSomeone');
              break;
            case 'I want a fresh start':
              navigation.navigate('FreshStart');
              break;
            case 'I need a break':
              navigation.navigate('NeedABreak');
              break;
            case 'My matches are not responding':
              navigation.navigate('Feedback', {
                reason: item.text,
                type: 'MATCHES',
              });
              break;
            case `I didn't get good matches`:
              navigation.navigate('Feedback', {
                reason: item.text,
                type: 'MATCHES',
              });
              break;
            case `I didn't like the memes`:
              navigation.navigate('Feedback', {
                reason: item.text,
                type: 'MEMES',
              });
              break;
            case `Facing nasty bugs`:
              navigation.navigate('Feedback', {
                reason: item.text,
                type: 'BUGS',
              });
              break;
            case `Others`:
              navigation.navigate('Feedback', {
                reason: item.text,
                type: 'OTHERS',
              });
              break;
          }
          // if(item === '')
        }}
      >
        <View
          style={{
            overflow: 'hidden',
            height: dimensions[20],
            width: dimensions[23],
            borderTopLeftRadius: 12,
            borderBottomLeftRadius: 12,
          }}
        >
          <FastImage
            style={styles.imageWrapper}
            source={{
              uri: item.url,
            }}
          />
        </View>
        <StyledText
          style={{
            flex: 1,
          }}
        >
          {item.text}
        </StyledText>

        <ForwardIcon color={colors.blueTypo} strokeWidth={2.4} />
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
              <BackWithShaftIcon
                color={colors.steelBlue}
                size={dimensions[4]}
              />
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
