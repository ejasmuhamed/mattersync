// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {useIsFocused, useRoute} from '@react-navigation/native';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {defineMessages, useIntl} from 'react-intl';
import {FlatList, ScrollView, StyleSheet, View} from 'react-native';
import Animated, {useAnimatedStyle, useSharedValue, withTiming} from 'react-native-reanimated';
import {SafeAreaView, type Edge} from 'react-native-safe-area-context';

import FilterChip from '@components/filter_chip';
import NavigationHeader from '@components/navigation_header';
import {Screens} from '@constants';
import {SCREENS_AS_BOTTOM_SHEET} from '@constants/screens';
import useAndroidHomeTabBackHandler from '@hooks/android_home_tab_back_handler';
import {useDefaultHeaderHeight} from '@hooks/header';
import {useMarkAllThreadsAsRead} from '@hooks/mark_all_threads_as_read';
import {useTeamSwitch} from '@hooks/team_switch';
import ThreadsList from '@screens/global_threads/threads_list';
import RecentMentions from '@screens/home/recent_mentions';
import {useCurrentScreen} from '@store/navigation_store';

import type {NavigationButtonProps} from '@components/navigation_button';
import type ThreadModel from '@typings/database/models/servers/thread';

type ActivityFilter = GlobalThreadsTab | 'mentions';

type Props = {
    isCRTEnabled: boolean;
    teamId: string;
    unreadCount: number;
}

const FILTER_TEST_ID = 'activity.filter';
const THREADS_TEST_ID = 'global_threads.threads_list';

const edges: Edge[] = ['left', 'right'];

const messages = defineMessages({
    title: {id: 'activity.title', defaultMessage: 'Activity'},
    all: {id: 'global_threads.allThreads', defaultMessage: 'All Your Threads'},
    unreads: {id: 'chat_list.filter.unread', defaultMessage: 'Unread'},
    mentions: {id: 'tab_bar.mentions', defaultMessage: 'Mentions'},
    markAllRead: {id: 'activity.mark_all_read', defaultMessage: 'Mark all threads as read'},
});

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },
    filters: {
        gap: 8,
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
});

const Activity = ({isCRTEnabled, teamId, unreadCount}: Props) => {
    const {formatMessage} = useIntl();
    const route = useRoute();
    const isFocused = useIsFocused();
    const currentScreen = useCurrentScreen();
    const switchingTeam = useTeamSwitch();
    const defaultHeight = useDefaultHeaderHeight();
    const markAllAsRead = useMarkAllThreadsAsRead(teamId);
    const listRef = useRef<FlatList<ThreadModel>>(null);
    const [selected, setSelected] = useState<ActivityFilter>('all');

    // Without collapsed threads the server has no threads to list, only mentions.
    const filter = isCRTEnabled ? selected : 'mentions';

    useAndroidHomeTabBackHandler(Screens.MENTIONS);

    const isCovered = Boolean(currentScreen && SCREENS_AS_BOTTOM_SHEET.has(currentScreen)) || currentScreen === Screens.PERMALINK || currentScreen === Screens.GALLERY;
    const direction = (route.params as {direction?: string} | undefined)?.direction;
    const hiddenOffset = direction === 'left' ? -25 : 25;
    const opacity = useSharedValue(isFocused ? 1 : 0);
    const translateX = useSharedValue(isFocused ? 0 : hiddenOffset);

    useEffect(() => {
        opacity.value = isFocused ? 1 : 0;
        translateX.value = isFocused ? 0 : hiddenOffset;
    }, [isFocused, hiddenOffset, opacity, translateX]);

    const animated = useAnimatedStyle(() => {
        if (isCovered) {
            return {};
        }

        return {
            opacity: withTiming(opacity.value, {duration: 150}),
            transform: [{translateX: withTiming(translateX.value, {duration: 150})}],
        };
    }, [isCovered]);

    const onSelect = useCallback((id: ActivityFilter) => {
        setSelected(id);
        listRef.current?.scrollToOffset({offset: 0, animated: false});
    }, []);

    const rightButtons = useMemo<NavigationButtonProps[] | undefined>(() => {
        if (filter === 'mentions') {
            return undefined;
        }

        return [{
            id: 'mark-all-read',
            accessibilityLabel: formatMessage(messages.markAllRead),
            disabled: !unreadCount,
            iconName: 'playlist-check',
            onPress: markAllAsRead,
            testID: `${THREADS_TEST_ID}.header.mark_all_as_read.button`,
        }];
    }, [filter, formatMessage, markAllAsRead, unreadCount]);

    const containerStyle = useMemo(() => [styles.flex, {marginTop: defaultHeight}, animated], [animated, defaultHeight]);
    const unreadLabel = formatMessage(messages.unreads);

    return (
        <SafeAreaView
            edges={edges}
            style={styles.flex}
            testID='activity.screen'
        >
            <NavigationHeader
                isLargeTitle={false}
                rightButtons={rightButtons}
                showBackButton={false}
                title={formatMessage(messages.title)}
            />
            <Animated.View style={containerStyle}>
                {isCRTEnabled &&
                <View>
                    <ScrollView
                        contentContainerStyle={styles.filters}
                        horizontal={true}
                        showsHorizontalScrollIndicator={false}
                    >
                        <FilterChip
                            id='all'
                            label={formatMessage(messages.all)}
                            selected={filter === 'all'}
                            onSelect={onSelect}
                            testID={FILTER_TEST_ID}
                        />
                        <FilterChip
                            id='unreads'
                            label={unreadCount ? `${unreadLabel} ${unreadCount}` : unreadLabel}
                            selected={filter === 'unreads'}
                            onSelect={onSelect}
                            testID={FILTER_TEST_ID}
                        />
                        <FilterChip
                            id='mentions'
                            label={formatMessage(messages.mentions)}
                            selected={filter === 'mentions'}
                            onSelect={onSelect}
                            testID={FILTER_TEST_ID}
                        />
                    </ScrollView>
                </View>
                }
                {filter === 'mentions' && <RecentMentions/>}
                {filter !== 'mentions' && !switchingTeam &&
                <ThreadsList
                    key={teamId}
                    flatListRef={listRef}
                    tab={filter}
                    testID={THREADS_TEST_ID}
                />
                }
            </Animated.View>
        </SafeAreaView>
    );
};

export default Activity;
