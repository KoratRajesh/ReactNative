import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Props } from '../types';

const SunIcon = ({
    color = colors.primary.yaleBlue,
    size = dimensions[4],
}: Props) => {
    return (
        <View style={{ aspectRatio: 1, height: size }}>
            <Svg fill="none" height={'100%'} viewBox="0 0 16 17" width={'100%'}>
                <Path
                    d="M8.00342 5.72913C6.3473 5.72913 5.00342 7.07301 5.00342 8.72913C5.00342 10.3852 6.3473 11.7291 8.00342 11.7291C9.65954 11.7291 11.0034 10.3852 11.0034 8.72913C11.0034 7.07301 9.65954 5.72913 8.00342 5.72913Z"
                    stroke={color}
                    strokeWidth={1.6}
                />
                <Path
                    d="M8.07207 1.76727L8.07207 3.20871"
                    stroke={color}
                    strokeLinecap="round"
                    strokeWidth={1.4}
                />
                <Path
                    d="M8.07207 14.2502L8.07207 15.6916"
                    stroke={color}
                    strokeLinecap="round"
                    strokeWidth={1.4}
                />
                <Path
                    d="M3.13442 3.79779L4.15589 4.81483"
                    stroke={color}
                    strokeLinecap="round"
                    strokeWidth={1.4}
                />
                <Path
                    d="M11.9803 12.6054L13.0018 13.6224"
                    stroke={color}
                    strokeLinecap="round"
                    strokeWidth={1.4}
                />
                <Path
                    d="M1.09 8.6496L2.5314 8.6599"
                    stroke={color}
                    strokeLinecap="round"
                    strokeWidth={1.4}
                />
                <Path
                    d="M13.5724 8.73889L15.0138 8.7492"
                    stroke={color}
                    strokeLinecap="round"
                    strokeWidth={1.4}
                />
                <Path
                    d="M3.13194 13.6486L4.14655 12.6248"
                    stroke={color}
                    strokeLinecap="round"
                    strokeWidth={1.4}
                />
                <Path
                    d="M11.9185 4.78192L12.9331 3.75805"
                    stroke={color}
                    strokeLinecap="round"
                    strokeWidth={1.4}
                />
            </Svg>
        </View>
    );
};

export default SunIcon;

