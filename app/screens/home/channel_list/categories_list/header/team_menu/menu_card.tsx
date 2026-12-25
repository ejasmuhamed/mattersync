// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback, type ReactNode} from 'react';
import {Pressable, type PressableStateCallbackType, Text, View} from 'react-native';

import CompassIcon, {type CompassIconName} from '@components/compass_icon';
import {useTheme} from '@context/theme';
import {usePreventDoubleTap} from '@hooks/utils';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

type Props = {

    /** Shown in the top corner, outside the card's own button so it can be pressed by itself. */
    corner?: ReactNode;
    dimmed?: boolean;
    disabled?: boolean;
    icon: ReactNode;
    onPress: () => void;
    selected?: boolean;
    subtitle?: string;
    subtitleIsError?: boolean;
    testID: string;
    title: string;
}

type AddCardProps = {
    icon: CompassIconName;
    onPress: () => void;
    testID: string;
    title: string;
}

const CARD_HEIGHT = 112;
const CARD_GAP = 12;
export const CARD_ICON_SIZE = 40;
export const CARD_ROW_HEIGHT = CARD_HEIGHT + CARD_GAP;
export const CARDS_PER_ROW = 2;

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    cell: {
        padding: CARD_GAP / 2,
        width: `${100 / CARDS_PER_ROW}%`,
    },
    card: {
        backgroundColor: changeOpacity(theme.centerChannelColor, 0.04),
        borderColor: 'transparent',
        borderRadius: 16,
        borderWidth: 1.5,
        minHeight: CARD_HEIGHT,
        padding: 10,
    },
    selected: {
        backgroundColor: changeOpacity(theme.buttonBg, 0.08),
        borderColor: theme.buttonBg,
    },
    add: {
        alignItems: 'center',
        backgroundColor: 'transparent',
        borderColor: changeOpacity(theme.centerChannelColor, 0.24),
        borderStyle: 'dashed',
        gap: 6,
        justifyContent: 'center',
    },
    addText: {
        color: changeOpacity(theme.centerChannelColor, 0.72),
        textAlign: 'center',
        ...typography('Body', 100, 'SemiBold'),
    },
    pressed: {
        opacity: 0.72,
    },
    dimmed: {
        opacity: 0.5,
    },
    icon: {
        height: CARD_ICON_SIZE,
        width: CARD_ICON_SIZE,
    },
    texts: {
        flex: 1,
        justifyContent: 'center',
        marginTop: 8,
    },
    title: {
        color: theme.centerChannelColor,
        ...typography('Body', 100, 'SemiBold'),
    },
    subtitle: {
        color: changeOpacity(theme.centerChannelColor, 0.72),
        ...typography('Body', 75),
    },
    error: {
        color: theme.errorTextColor,
    },
    corner: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: 4,
        height: CARD_ICON_SIZE,
        position: 'absolute',
        right: (CARD_GAP / 2) + 10,
        top: (CARD_GAP / 2) + 11,
    },
}));

const MenuCard = ({corner, dimmed, disabled, icon, onPress, selected = false, subtitle, subtitleIsError, testID, title}: Props) => {
    const theme = useTheme();
    const styles = getStyleSheet(theme);
    const handlePress = usePreventDoubleTap(onPress);

    const cardStyle = useCallback(({pressed}: PressableStateCallbackType) => [
        styles.card,
        selected && styles.selected,
        pressed && styles.pressed,
    ], [selected, styles]);

    return (
        <View style={styles.cell}>
            <Pressable
                accessibilityRole='button'
                accessibilityState={{selected, disabled}}
                disabled={disabled}
                onPress={handlePress}
                style={cardStyle}
                testID={testID}
            >
                <View style={[styles.icon, dimmed && styles.dimmed]}>{icon}</View>
                <View style={styles.texts}>
                    <Text
                        numberOfLines={subtitle ? 1 : 2}
                        style={[styles.title, dimmed && styles.dimmed]}
                    >
                        {title}
                    </Text>
                    {Boolean(subtitle) && (
                        <Text
                            numberOfLines={1}
                            style={[styles.subtitle, subtitleIsError && styles.error]}
                        >
                            {subtitle}
                        </Text>
                    )}
                </View>
            </Pressable>
            {Boolean(corner) && (
                <View
                    pointerEvents='box-none'
                    style={styles.corner}
                >
                    {corner}
                </View>
            )}
        </View>
    );
};

export const AddCard = ({icon, onPress, testID, title}: AddCardProps) => {
    const theme = useTheme();
    const styles = getStyleSheet(theme);
    const handlePress = usePreventDoubleTap(onPress);

    const cardStyle = useCallback(({pressed}: PressableStateCallbackType) => [
        styles.card,
        styles.add,
        pressed && styles.pressed,
    ], [styles]);

    return (
        <View style={styles.cell}>
            <Pressable
                accessibilityRole='button'
                onPress={handlePress}
                style={cardStyle}
                testID={testID}
            >
                <CompassIcon
                    color={changeOpacity(theme.centerChannelColor, 0.64)}
                    name={icon}
                    size={24}
                />
                <Text
                    numberOfLines={2}
                    style={styles.addText}
                >
                    {title}
                </Text>
            </Pressable>
        </View>
    );
};

export default MenuCard;
