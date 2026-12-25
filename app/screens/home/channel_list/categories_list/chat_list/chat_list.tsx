// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {FlashList, type ListRenderItem} from '@shopify/flash-list';
import React, {type ReactElement, useCallback, useEffect, useMemo, useState} from 'react';
import {DeviceEventEmitter, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {fetchDirectChannelsInfo, makeDirectChannel, switchToChannelById} from '@actions/remote/channel';
import {syncTeamMembers} from '@actions/remote/team_members';
import {fetchAIBots} from '@agents/actions/remote/bots';
import FormattedText from '@components/formatted_text';
import Loading from '@components/loading';
import {Events, Screens} from '@constants';
import {BOTTOM_TAB_HEIGHT} from '@constants/view';
import {useServerUrl} from '@context/server';
import {useTheme} from '@context/theme';
import useDidMount from '@hooks/did_mount';
import {useIsInitialSync} from '@hooks/is_initial_sync';
import {useTeamSwitch} from '@hooks/team_switch';
import PerformanceMetricsManager from '@managers/performance_metrics_manager';
import {isDMorGM} from '@utils/channel';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

import LoadCategoriesError from '../categories/error';

import AgentItem from './agent_item';
import ChatItem from './chat_item';
import {fetchMissingPreviews} from './fetch_previews';
import FilterChips from './filter_chips';
import {FILTER_AGENTS, FILTER_ALL, FILTER_UNREAD, filterChats, getVisibleCategories, matchAgents, type Agent, type Chat, type ChatCategory} from './helpers';

import type ChannelModel from '@typings/database/models/servers/channel';

const DRAW_DISTANCE = 600;

// Chats move to the top when a message arrives. Anchoring to the rows on screen would scroll that chat out of view.
const KEEP_SCROLL_OFFSET = {disabled: true};

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    loading: {
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
    },
    empty: {
        color: changeOpacity(theme.centerChannelColor, 0.64),
        padding: 32,
        textAlign: 'center',
        ...typography('Body', 200),
    },
}));

type Row = Chat | {agent: Agent};

type Props = {
    agents: Agent[];
    agentsEnabled: boolean;
    categories: ChatCategory[];
    chats: Chat[];
    currentUserId: string;
    header: ReactElement;
    isConnected: boolean;
    isMilitaryTime: boolean;
    peopleIds: string[];
    teamId: string;
    timezone: UserTimezone | string;
    unreadIds: Set<string>;
};

const keyExtractor = (row: Row) => ('agent' in row ? row.agent.id : row.channel.id);
const getItemType = (row: Row) => ('agent' in row ? 'agent' : 'chat');

const ChatList = ({agents, agentsEnabled, categories, chats, currentUserId, header, isConnected, isMilitaryTime, peopleIds, teamId, timezone, unreadIds}: Props) => {
    const theme = useTheme();
    const styles = getStyleSheet(theme);
    const serverUrl = useServerUrl();
    const insets = useSafeAreaInsets();
    const switchingTeam = useTeamSwitch();
    const isInitialSync = useIsInitialSync(serverUrl);
    const [initialLoad, setInitialLoad] = useState(chats.length === 0);
    const [filter, setFilter] = useState(FILTER_ALL);

    const visibleCategories = useMemo(() => getVisibleCategories(categories), [categories]);
    const {chatIds: agentChatIds, newAgents} = useMemo(() => matchAgents(chats, agents, currentUserId), [agents, chats, currentUserId]);
    const isKnownFilter = filter === FILTER_UNREAD || (filter === FILTER_AGENTS && agents.length > 0) || visibleCategories.some((c) => c.id === filter);
    const activeFilter = isKnownFilter ? filter : FILTER_ALL;
    const rows = useMemo(() => {
        const visible: Row[] = filterChats(chats, activeFilter, {agentChatIds, categories: visibleCategories, unreadIds});
        if (activeFilter === FILTER_ALL || activeFilter === FILTER_AGENTS) {
            return visible.concat(newAgents.map((agent) => ({agent})));
        }
        return visible;
    }, [activeFilter, agentChatIds, chats, newAgents, unreadIds, visibleCategories]);

    // The tab bar overlays the list; without this the last chat cannot scroll above it.
    const contentStyle = useMemo(() => ({paddingBottom: BOTTOM_TAB_HEIGHT + insets.bottom}), [insets.bottom]);
    const extraData = useMemo(() => ({isMilitaryTime, timezone, currentUserId}), [isMilitaryTime, timezone, currentUserId]);

    useDidMount(() => {
        const t = setTimeout(() => setInitialLoad(false), 0);
        return () => clearTimeout(t);
    });

    useEffect(() => {
        if (!switchingTeam) {
            PerformanceMetricsManager.endMetric('mobile_team_switch', serverUrl);
        }
    }, [switchingTeam, serverUrl]);

    useEffect(() => {
        const withoutName = chats.map((c) => c.channel).filter((c) => isDMorGM(c) && !c.displayName);
        if (withoutName.length) {
            fetchDirectChannelsInfo(serverUrl, withoutName);
        }
    }, [chats, serverUrl]);

    useEffect(() => {
        if (agentsEnabled && !isInitialSync) {
            fetchAIBots(serverUrl);
        }
    }, [agentsEnabled, isInitialSync, serverUrl]);

    // Runs again after reconnecting, as people may have joined or left meanwhile
    useEffect(() => {
        if (isConnected && peopleIds.length && teamId && !isInitialSync && !switchingTeam) {
            syncTeamMembers(serverUrl, teamId, peopleIds);
        }
    }, [isConnected, isInitialSync, peopleIds, serverUrl, switchingTeam, teamId]);

    useEffect(() => {
        if (isInitialSync || switchingTeam) {
            return undefined;
        }

        let cancelled = false;
        fetchMissingPreviews(serverUrl, chats, () => cancelled);
        return () => {
            cancelled = true;
        };
    }, [chats, isInitialSync, serverUrl, switchingTeam]);

    const onPress = useCallback((channel: ChannelModel) => {
        DeviceEventEmitter.emit(Events.ACTIVE_SCREEN, Screens.CHANNEL);
        PerformanceMetricsManager.startMetric('mobile_channel_switch');
        switchToChannelById(serverUrl, channel.id);
    }, [serverUrl]);

    const onAgentPress = useCallback((agent: Agent) => {
        DeviceEventEmitter.emit(Events.ACTIVE_SCREEN, Screens.CHANNEL);
        return makeDirectChannel(serverUrl, agent.id, agent.displayName);
    }, [serverUrl]);

    const renderItem: ListRenderItem<Row> = useCallback(({item}) => {
        if ('agent' in item) {
            return (
                <AgentItem
                    agent={item.agent}
                    onPress={onAgentPress}
                />
            );
        }

        return (
            <ChatItem
                channel={item.channel}
                currentUserId={currentUserId}
                isMilitaryTime={isMilitaryTime}
                lastPostAt={item.lastPostAt}
                onPress={onPress}
                timezone={timezone}
            />
        );
    }, [currentUserId, isMilitaryTime, onAgentPress, onPress, timezone]);

    if (switchingTeam || (!chats.length && (initialLoad || isInitialSync))) {
        return (
            <>
                {header}
                <View style={styles.loading}>
                    <Loading
                        size='large'
                        themeColor='sidebarText'
                        testID='categories.loading'
                    />
                </View>
            </>
        );
    }

    if (!chats.length) {
        return (
            <>
                {header}
                <LoadCategoriesError/>
            </>
        );
    }

    return (
        <FlashList<Row>
            testID='channel_list.flat_list'
            data={rows}
            getItemType={getItemType}
            extraData={extraData}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            drawDistance={DRAW_DISTANCE}
            maintainVisibleContentPosition={KEEP_SCROLL_OFFSET}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={contentStyle}
            ListHeaderComponent={
                <>
                    {header}
                    <FilterChips
                        categories={visibleCategories}
                        hasAgents={agents.length > 0}
                        selected={activeFilter}
                        unreadCount={unreadIds.size}
                        onSelect={setFilter}
                    />
                </>
            }
            ListEmptyComponent={
                <FormattedText
                    id='chat_list.empty'
                    defaultMessage='No chats here yet'
                    style={styles.empty}
                    testID='chat_list.empty'
                />
            }
        />
    );
};

export default ChatList;
