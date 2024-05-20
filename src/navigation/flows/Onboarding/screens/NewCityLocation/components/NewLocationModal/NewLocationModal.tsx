import { View, Pressable } from 'react-native';
import styles from './styles';
import { Props } from './types';
import FastImage from 'react-native-fast-image';
import { BaseButton, Show, StyledText } from '@components';
import { colors } from '@foundation';
import { useEffect } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

const NewLocationModal = ({ data, onClose, onSubmit }: Props) => {
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventName: 'Popup appeared',
      eventType: EventEnum.PreLoginLocationScreen,
      properties: {
        cities: data.highlightWordsHeader,
      },
    });
  }, [data.highlightWordsHeader]);
  const onClickSubmit = () => {
    AnalyticsManager.logEvent({
      eventName: 'Popup submit',
      eventType: EventEnum.PreLoginLocationScreen,
      properties: {
        cities: data.highlightWordsHeader,
      },
    });
    onSubmit();
  };
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onClose} />
      <View style={styles.innerWrapper}>
        <FastImage
          source={require('@images/location-permission-screen/location.webp')}
          style={styles.locationIcon}
        />
        <View style={styles.textWrapper}>
          <StyledText style={styles.text} variant="h3">
            {data.header.split(' ').map((word) => {
              const isColoredText = data.highlightWordsHeader.includes(word);
              return (
                <StyledText
                  key={word}
                  variant="h3"
                  style={{
                    color: isColoredText
                      ? colors._newColors.primary.yaleBlue
                      : colors._newColors.typography.vampireBlack,
                  }}
                >
                  {word}{' '}
                </StyledText>
              );
            })}
          </StyledText>
          <Show when={data.body.length > 0}>
            <StyledText
              style={[
                styles.text,
                { color: colors._newColors.typography.onyx },
              ]}
            >
              {data.body}
            </StyledText>
          </Show>
        </View>
        <BaseButton label="Yes, get me in!" onPress={onClickSubmit} />
      </View>
    </View>
  );
};

export default NewLocationModal;
