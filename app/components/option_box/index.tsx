// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback, useEffect, useState} from 'react';
import {Pressable, type PressableStateCallbackType, type StyleProp, Text, type ViewStyle} from 'react-native';

import CompassIcon, {type CompassIconName} from '@components/compass_icon';
import {getBubbleTheme} from '@components/post_list/post/bubble/utils';
import {useTheme} from '@context/theme';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

type OptionBoxProps = {
    activeIconName?: CompassIconName;
    activeText?: string;
    containerStyle?: StyleProp<ViewStyle>;
    iconName: CompassIconName;
    isActive?: boolean;

    /** A solid card with an accent icon, for boxes that sit on a patterned background. */
    isRaised?: boolean;
    onPress: () => void;
    testID?: string;
    text: string;
    destructiveIconName?: CompassIconName;
    destructiveText?: string;
    isDestructive?: boolean;
}

export const OPTIONS_HEIGHT = 62;

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    container: {
        alignItems: 'center',
        backgroundColor: changeOpacity(theme.centerChannelColor, 0.04),
        borderRadius: 4,
        flex: 1,
        maxHeight: OPTIONS_HEIGHT,
        justifyContent: 'center',
        minWidth: 60,
    },
    raisedContainer: {
        backgroundColor: getBubbleTheme(theme, false).centerChannelBg,
        borderRadius: 16,
        gap: 6,
        maxHeight: undefined,
        paddingHorizontal: 4,
        paddingVertical: 12,
    },
    raisedPressed: {
        opacity: 0.72,
    },
    raisedText: {
        color: changeOpacity(theme.centerChannelColor, 0.88),
        ...typography('Body', 75, 'SemiBold'),
    },
    destructiveContainer: {
        backgroundColor: changeOpacity(theme.dndIndicator, 0.04),
    },
    text: {
        color: changeOpacity(theme.centerChannelColor, 0.56),
        paddingHorizontal: 5,
        width: '100%',
        textAlign: 'center',
        ...typography('Body', 50, 'SemiBold'),
    },
}));

const OptionBox = ({
    activeIconName,
    activeText,
    containerStyle,
    iconName,
    isActive,
    isRaised = false,
    onPress,
    testID,
    text,
    destructiveIconName,
    destructiveText,
    isDestructive,
}: OptionBoxProps) => {
    const theme = useTheme();
    const [activated, setActivated] = useState(isActive);
    const styles = getStyleSheet(theme);

    const pressedStyle = useCallback(({pressed}: PressableStateCallbackType) => {
        if (isRaised) {
            return [styles.container, styles.raisedContainer, containerStyle, pressed && styles.raisedPressed];
        }

        const style = [styles.container, containerStyle, isDestructive && styles.destructiveContainer];
        const baseBgColor = isDestructive ? theme.dndIndicator : theme.buttonBg;

        if (activated) {
            style.push({
                backgroundColor: changeOpacity(baseBgColor, 0.08),
            });
        }

        if (pressed) {
            style.push({
                backgroundColor: changeOpacity(baseBgColor, 0.16),
            });
        }

        return style;
    }, [styles, containerStyle, isDestructive, isRaised, theme.dndIndicator, theme.buttonBg, activated]);

    const handleOnPress = useCallback(() => {
        if (activeIconName || activeText) {
            setActivated(!activated);
        }
        onPress();
    }, [activated, activeIconName, activeText, onPress]);

    useEffect(() => {
        setActivated(isActive);
    }, [isActive]);

    const destructIconName = (isDestructive && destructiveIconName) ? destructiveIconName : undefined;
    const destructColor = isDestructive ? theme.dndIndicator : undefined;
    const destructText = (isDestructive && destructiveText) ? destructiveText : undefined;

    return (
        <Pressable
            accessibilityRole='button'
            onPress={handleOnPress}
            style={pressedStyle}
            testID={testID}
        >
            {({pressed}) => {
                const highlightColor = isRaised ? theme.linkColor : theme.buttonBg;
                const iconColor = isRaised || pressed || activated ? highlightColor : changeOpacity(theme.centerChannelColor, 0.56);
                return (
                    <>
                        <CompassIcon
                            color={destructColor || iconColor}
                            name={destructIconName || (activated && activeIconName ? activeIconName : iconName)}
                            size={24}
                        />
                        <Text
                            numberOfLines={1}
                            style={[styles.text, isRaised ? styles.raisedText : {color: destructColor || ((pressed || activated) ? theme.buttonBg : changeOpacity(theme.centerChannelColor, 0.56))}]}
                            testID={`${testID}.label`}
                        >
                            {destructText || (activated && activeText ? activeText : text)}
                        </Text>
                    </>
                );
            }}
        </Pressable>
    );
};

export default OptionBox;
