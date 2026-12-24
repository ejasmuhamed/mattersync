// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React from 'react';
import {defineMessages, useIntl} from 'react-intl';
import {ScrollView, StyleSheet, View} from 'react-native';

import FilterChip from '@components/filter_chip';
import {CHANNELS_CATEGORY, DMS_CATEGORY, FAVORITES_CATEGORY} from '@constants/categories';

import {FILTER_AGENTS, FILTER_ALL, FILTER_UNREAD, type ChatCategory} from './helpers';

const messages = defineMessages({
    all: {id: 'chat_list.filter.all', defaultMessage: 'All'},
    agents: {id: 'agents.home_button.title', defaultMessage: 'Agents'},
    unread: {id: 'chat_list.filter.unread', defaultMessage: 'Unread'},
    [FAVORITES_CATEGORY]: {id: 'channel_list.favorites_category', defaultMessage: 'Favorites'},
    [CHANNELS_CATEGORY]: {id: 'channel_list.channels_category', defaultMessage: 'Channels'},
    [DMS_CATEGORY]: {id: 'channel_list.dms_category', defaultMessage: 'Direct messages'},
});

const styles = StyleSheet.create({
    container: {
        gap: 8,
        paddingHorizontal: 16,
        paddingBottom: 8,
        paddingTop: 8,
    },
});

const TEST_ID = 'chat_list.filter';

type Props = {
    categories: ChatCategory[];
    hasAgents: boolean;
    selected: string;
    unreadCount: number;
    onSelect: (id: string) => void;
}

const FilterChips = ({categories, hasAgents, selected, unreadCount, onSelect}: Props) => {
    const {formatMessage} = useIntl();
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
                <FilterChip
                    id={FILTER_ALL}
                    label={formatMessage(messages.all)}
                    selected={selected === FILTER_ALL}
                    onSelect={onSelect}
                    testID={TEST_ID}
                />
                <FilterChip
                    id={FILTER_UNREAD}
                    label={unreadCount ? `${unreadLabel} ${unreadCount}` : unreadLabel}
                    selected={selected === FILTER_UNREAD}
                    onSelect={onSelect}
                    testID={TEST_ID}
                />
                {hasAgents &&
                <FilterChip
                    id={FILTER_AGENTS}
                    label={formatMessage(messages.agents)}
                    selected={selected === FILTER_AGENTS}
                    onSelect={onSelect}
                    testID={TEST_ID}
                />
                }
                {categories.map(({id, type, displayName}) => (
                    <FilterChip
                        key={id}
                        id={id}
                        label={type in messages ? formatMessage(messages[type as keyof typeof messages]) : displayName}
                        selected={selected === id}
                        onSelect={onSelect}
                        testID={TEST_ID}
                    />
                ))}
            </ScrollView>
        </View>
    );
};

export default FilterChips;
