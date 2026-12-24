// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback} from 'react';
import {Pressable, Text} from 'react-native';

import {useTheme} from '@context/theme';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    chip: {
        borderRadius: 16,
        height: 32,
        justifyContent: 'center',
        paddingHorizontal: 14,
        backgroundColor: changeOpacity(theme.centerChannelColor, 0.08),
    },
    chipSelected: {
        backgroundColor: changeOpacity(theme.buttonBg, 0.16),
    },
    pressed: {
        opacity: 0.72,
    },
    text: {
        color: changeOpacity(theme.centerChannelColor, 0.72),
        ...typography('Body', 100, 'SemiBold'),
    },
    textSelected: {
        color: theme.linkColor,
    },
}));

type Props<T extends string> = {
    id: T;
    label: string;
    selected: boolean;
    onSelect: (id: T) => void;
    testID: string;
}

const FilterChip = <T extends string>({id, label, selected, onSelect, testID}: Props<T>) => {
    const theme = useTheme();
    const styles = getStyleSheet(theme);
    const onPress = useCallback(() => onSelect(id), [id, onSelect]);

    return (
        <Pressable
            accessibilityRole='button'
            accessibilityState={{selected}}
            onPress={onPress}
            style={({pressed}) => [styles.chip, selected && styles.chipSelected, pressed && styles.pressed]}
            testID={`${testID}.${id}${selected ? '.selected' : ''}`}
        >
            <Text style={[styles.text, selected && styles.textSelected]}>{label}</Text>
        </Pressable>
    );
};

export default FilterChip;
