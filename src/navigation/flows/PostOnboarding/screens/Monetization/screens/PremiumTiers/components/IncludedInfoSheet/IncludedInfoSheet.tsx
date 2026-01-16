import styles from './styles';
import { Props } from './types';
import { View } from 'react-native';
import { StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';

const IncludedInfoSheet = ({ title, description, source, list }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.headerWrapper}>
        <View style={styles.iconWrapper}>
          <FastImage
            resizeMode="contain"
            source={source}
            style={styles.infoIcon}
          />
        </View>
        <StyledText style={styles.header} variant="h3">
          {title}
        </StyledText>
        {!!description && (
          <StyledText style={styles.description} variant="b2-m">
            {description}
          </StyledText>
        )}
      </View>
      {!!list && list.length > 0 && (
        <View style={styles.listContainer}>
          {list.map((item) => (
            <StyledText key={item} style={styles.listText} variant="b2-m">
              {item}
            </StyledText>
          ))}
        </View>
      )}
    </View>
  );
};

export default IncludedInfoSheet;
