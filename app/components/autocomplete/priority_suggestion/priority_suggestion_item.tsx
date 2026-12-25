// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback} from 'react';
import {Pressable, type PressableStateCallbackType, Text, View} from 'react-native';

import CompassIcon, {type CompassIconName} from '@components/compass_icon';
import {useTheme} from '@context/theme';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

export type PrioritySuggestionItemProps = {
    description?: string;
    icon: CompassIconName;
    iconColor?: string;
    id: string;
    label: string;
    onPress: (value: PostPriority) => void;
    selected: boolean;

    /** The priority of the message once this is chosen. */
    value: PostPriority;
}

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    container: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: 12,
        minHeight: 48,
        paddingVertical: 6,
    },
    pressed: {
        opacity: 0.72,
    },
    text: {
        flex: 1,
    },
    label: {
        color: theme.centerChannelColor,
        ...typography('Body', 200),
    },
    description: {
        color: changeOpacity(theme.centerChannelColor, 0.64),
        ...typography('Body', 75),
    },
}));

const PrioritySuggestionItem = ({
    description,
    icon,
    iconColor,
    id,
    label,
    onPress,
    selected,
    value,
}: PrioritySuggestionItemProps) => {
    const theme = useTheme();
    const styles = getStyleSheet(theme);
    const handlePress = useCallback(() => onPress(value), [onPress, value]);
    const containerStyle = useCallback(({pressed}: PressableStateCallbackType) => [
        styles.container,
        pressed && styles.pressed,
    ], [styles]);
    const testID = `autocomplete.priority_suggestion_item.${id}`;

    return (
        <Pressable
            accessibilityRole='button'
            accessibilityState={{selected}}
            onPress={handlePress}
            style={containerStyle}
            testID={testID}
        >
            <CompassIcon
                color={iconColor || changeOpacity(theme.centerChannelColor, 0.64)}
                name={icon}
                size={24}
            />
            <View style={styles.text}>
                <Text style={styles.label}>{label}</Text>
                {Boolean(description) && (
                    <Text
                        numberOfLines={2}
                        style={styles.description}
                    >
                        {description}
                    </Text>
                )}
            </View>
            {selected && (
                <CompassIcon
                    color={theme.linkColor}
                    name='check'
                    size={20}
                    testID={`${testID}.selected`}
                />
            )}
        </Pressable>
    );
};

export default PrioritySuggestionItem;
