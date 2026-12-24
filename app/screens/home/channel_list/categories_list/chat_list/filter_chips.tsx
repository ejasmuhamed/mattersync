// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback} from 'react';
import {defineMessages, useIntl} from 'react-intl';
import {Pressable, ScrollView, Text, View} from 'react-native';

import {CHANNELS_CATEGORY, DMS_CATEGORY, FAVORITES_CATEGORY} from '@constants/categories';
import {useTheme} from '@context/theme';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

import {FILTER_AGENTS, FILTER_ALL, FILTER_UNREAD, type ChatCategory} from './helpers';

const messages = defineMessages({
    all: {id: 'chat_list.filter.all', defaultMessage: 'All'},
    agents: {id: 'agents.home_button.title', defaultMessage: 'Agents'},
    unread: {id: 'chat_list.filter.unread', defaultMessage: 'Unread'},
    [FAVORITES_CATEGORY]: {id: 'channel_list.favorites_category', defaultMessage: 'Favorites'},
    [CHANNELS_CATEGORY]: {id: 'channel_list.channels_category', defaultMessage: 'Channels'},
    [DMS_CATEGORY]: {id: 'channel_list.dms_category', defaultMessage: 'Direct messages'},
});

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    container: {
        gap: 8,
        paddingHorizontal: 16,
        paddingBottom: 8,
        paddingTop: 8,
    },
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

type ChipProps = {
    id: string;
    label: string;
    selected: boolean;
    onSelect: (id: string) => void;
}

const Chip = ({id, label, selected, onSelect}: ChipProps) => {
    const theme = useTheme();
    const styles = getStyleSheet(theme);
    const onPress = useCallback(() => onSelect(id), [id, onSelect]);

    return (
        <Pressable
            accessibilityRole='button'
            accessibilityState={{selected}}
            onPress={onPress}
            style={({pressed}) => [styles.chip, selected && styles.chipSelected, pressed && styles.pressed]}
            testID={`chat_list.filter.${id}${selected ? '.selected' : ''}`}
        >
            <Text style={[styles.text, selected && styles.textSelected]}>{label}</Text>
        </Pressable>
    );
};

type Props = {
    categories: ChatCategory[];
    hasAgents: boolean;
    selected: string;
    unreadCount: number;
    onSelect: (id: string) => void;
}

const FilterChips = ({categories, hasAgents, selected, unreadCount, onSelect}: Props) => {
    const {formatMessage} = useIntl();
    const theme = useTheme();
    const styles = getStyleSheet(theme);
    const unreadLabel = formatMessage(messages.unread);

    return (
        <View>
            <ScrollView
                horizontal={true}
                contentContainerStyle={styles.container}
                keyboardShouldPersistTaps='handled'
                showsHorizontalScrollIndicator={false}
                testID='chat_list.filters'
            >
                <Chip
                    id={FILTER_ALL}
                    label={formatMessage(messages.all)}
                    selected={selected === FILTER_ALL}
                    onSelect={onSelect}
                />
                <Chip
                    id={FILTER_UNREAD}
                    label={unreadCount ? `${unreadLabel} ${unreadCount}` : unreadLabel}
                    selected={selected === FILTER_UNREAD}
                    onSelect={onSelect}
                />
                {hasAgents &&
                <Chip
                    id={FILTER_AGENTS}
                    label={formatMessage(messages.agents)}
                    selected={selected === FILTER_AGENTS}
                    onSelect={onSelect}
                />
                }
                {categories.map(({id, type, displayName}) => (
                    <Chip
                        key={id}
                        id={id}
                        label={type in messages ? formatMessage(messages[type as keyof typeof messages]) : displayName}
                        selected={selected === id}
                        onSelect={onSelect}
                    />
                ))}
            </ScrollView>
        </View>
    );
};

export default FilterChips;
