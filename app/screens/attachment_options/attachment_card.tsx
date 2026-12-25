// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback} from 'react';
import {Pressable, type PressableStateCallbackType, Text, View} from 'react-native';

import CompassIcon, {type CompassIconName} from '@components/compass_icon';
import {useTheme} from '@context/theme';
import {usePreventDoubleTap} from '@hooks/utils';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

type Props = {

    /** Given to the main choices: a tall card with a large icon on this color. */
    color?: string;
    icon: CompassIconName;
    onPress: () => void;
    testID: string;
    title: string;
}

export const MAIN_CARD_HEIGHT = 128;
export const SMALL_CARD_HEIGHT = 56;
export const CARD_GAP = 12;

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    card: {
        alignItems: 'center',
        backgroundColor: changeOpacity(theme.centerChannelColor, 0.06),
        borderRadius: 16,
        flex: 1,
        flexDirection: 'row',
        gap: 10,
        height: SMALL_CARD_HEIGHT,
        justifyContent: 'center',
        paddingHorizontal: 12,
    },
    main: {
        flexDirection: 'column',
        height: MAIN_CARD_HEIGHT,
    },
    pressed: {
        opacity: 0.72,
    },
    mainIcon: {
        alignItems: 'center',
        borderRadius: 28,
        height: 56,
        justifyContent: 'center',
        width: 56,
    },
    title: {
        color: theme.centerChannelColor,
        flexShrink: 1,
        ...typography('Body', 100, 'SemiBold'),
    },
    mainTitle: {
        ...typography('Body', 200, 'SemiBold'),
    },
}));

const AttachmentCard = ({color, icon, onPress, testID, title}: Props) => {
    const theme = useTheme();
    const styles = getStyleSheet(theme);
    const handlePress = usePreventDoubleTap(onPress);

    const cardStyle = useCallback(({pressed}: PressableStateCallbackType) => [
        styles.card,
        Boolean(color) && styles.main,
        pressed && styles.pressed,
    ], [color, styles]);

    return (
        <Pressable
            accessibilityRole='button'
            onPress={handlePress}
            style={cardStyle}
            testID={testID}
        >
            {color ? (
                <View style={[styles.mainIcon, {backgroundColor: color}]}>
                    <CompassIcon
                        color='#ffffff'
                        name={icon}
                        size={28}
                    />
                </View>
            ) : (
                <CompassIcon
                    color={changeOpacity(theme.centerChannelColor, 0.72)}
                    name={icon}
                    size={22}
                />
            )}
            <Text
                numberOfLines={1}
                style={[styles.title, Boolean(color) && styles.mainTitle]}
            >
                {title}
            </Text>
        </Pressable>
    );
};

export default AttachmentCard;
