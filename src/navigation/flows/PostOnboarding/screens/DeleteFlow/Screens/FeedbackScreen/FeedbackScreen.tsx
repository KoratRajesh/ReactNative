import {
  BackWithShaftIcon,
  BaseButton,
  DeleteIcon,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Props } from './types';
import { TextArea } from '../../Components';
import { useState } from 'react';
import FastImage from 'react-native-fast-image';
import { Bubble } from '../../../ChatMessages/components';

const FeedbackScreen = ({ navigation, route }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const { type } = route.params;
  const [feedback, setFeedback] = useState('');

  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[14]),
    paddingHorizontal: dimensions[5],
    flex: 1,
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
        </View>
        <View style={styles.wrapper}>
          <View
            style={{
              gap: dimensions[6],
              backgroundColor: colors.white,
              width: '100%',
              padding: 16,
              borderRadius: 12,
            }}
          >
            <StyledText
              variant="h3"
              style={{
                textAlign: 'center',
              }}
            >
              Help us improve?
            </StyledText>
            <StyledText
              style={{
                textAlign: 'center',
              }}
            >
              Please share any details that can help us understand what you
              didn’t like about the matches you were shown.
            </StyledText>
            <TextArea
              autoFocus
              isSingleLine
              blurOnSubmit={false}
              isTextEmpty={false}
              label="I work at"
              placeholder="Write your feedback"
              placeholderTextColor={colors.mediumGray}
              onChangeText={setFeedback}
              onPress={() => {
                console.log('submit feedback');
              }}
            />
            <BaseButton
              isDisabled={feedback.length === 0}
              label="Delete my account"
              icon={
                <DeleteIcon
                  color={colors.white}
                  fillColor={colors.transparent}
                  strokeWidth={2.4}
                />
              }
            />
            <View
              style={{
                height: 1.2,
                backgroundColor: colors.divider1,
              }}
            />
            <InfoContainer type={type} />
          </View>
        </View>
        <View
          style={{
            flex: 1,
          }}
        />
        <BaseButton
          label="Delete my account"
          icon={
            <DeleteIcon
              color={colors.white}
              fillColor={colors.transparent}
              strokeWidth={2.4}
            />
          }
        />
      </View>
    </ScreenFrame>
  );
};

const InfoContainer = ({ type }) => {
  if (type !== 'MATCH') {
    return (
      <View
        style={{
          flexDirection: 'row',

          justifyContent: 'space-between',
          gap: 8,
          alignItems: 'flex-end',
        }}
      >
        <FastImage
          resizeMode="contain"
          source={require('@images/common/schmooze-boo-button.webp')}
          style={{
            width: 44,
            height: 44,
          }}
        />
        <Bubble isSentBySelf={false} maxWidth={'80%'}>
          <StyledText style={{}}>
            1000’s of users join Schmooze every day. Stick around a few days and
            see who you find?
          </StyledText>
        </Bubble>
      </View>
    );
  }
  return (
    <View
      style={{
        borderRadius: 12,
        padding: 12,
        flexDirection: 'row',
        backgroundColor: colors.blueL5,
      }}
    >
      <FastImage
        style={{
          height: dimensions[8],
          width: dimensions[8],
          gap: dimensions[3],
        }}
      />

      <StyledText
        style={{
          flex: 1,
        }}
      >
        {type == 'MEMES'
          ? `Update meme vibe to see the memes you like. `
          : type === 'BUGS'
          ? 'Talk to us? We’ll work on the resolving the bug asap!'
          : ''}
        {type === 'MEMES' ? (
          <StyledText
            style={{
              color: colors.blueTypo,
            }}
          >
            Try now?
          </StyledText>
        ) : null}
      </StyledText>
    </View>
  );
};

export default FeedbackScreen;
