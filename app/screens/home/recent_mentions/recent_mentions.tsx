// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {useIsFocused} from '@react-navigation/native';
import React, {useCallback, useState, useEffect, useMemo} from 'react';
import {ActivityIndicator, FlatList, type ListRenderItemInfo, StyleSheet, View} from 'react-native';

import {fetchRecentMentions} from '@actions/remote/search';
import DateSeparator from '@components/post_list/date_separator';
import PostWithChannelInfo from '@components/post_with_channel_info';
import {Screens} from '@constants';
import {PostConfigProvider} from '@context/post_config';
import {useServerUrl} from '@context/server';
import {useTheme} from '@context/theme';
import {useClearViewableItemsOnUnmount} from '@hooks/in_viewport';
import {getDateForDateLine, selectOrderedPosts} from '@utils/post_list';
import {emitPostsInViewport} from '@utils/post_list/viewport';

import EmptyState from './components/empty';

import type {PostListItem, PostListOtherItem, ViewableItemsChanged} from '@typings/components/post_list';
import type PostModel from '@typings/database/models/servers/post';
import type UserModel from '@typings/database/models/servers/user';

type Props = {
    currentUser: UserModel;
    appsEnabled: boolean;
    customEmojiNames: string[];
    currentTimezone: string | null;
    mentions: PostModel[];
}

const styles = StyleSheet.create({
    content: {
        flexGrow: 1,
    },
    flex: {
        flex: 1,
    },
    empty: {
        alignItems: 'center',
        flex: 1,
        justifyContent: 'center',
    },
});

const RecentMentions = ({appsEnabled, currentUser, customEmojiNames, mentions, currentTimezone}: Props) => {
    const theme = useTheme();
    useClearViewableItemsOnUnmount(Screens.MENTIONS);
    const isFocused = useIsFocused();
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);
    const serverUrl = useServerUrl();

    useEffect(() => {
        if (isFocused) {
            setLoading(true);
            fetchRecentMentions(serverUrl).finally(() => {
                setLoading(false);
            });
        }
    }, [serverUrl, isFocused]);

    const posts = useMemo(() => selectOrderedPosts(mentions, 0, false, '', '', false, currentTimezone, false).reverse(), [currentTimezone, mentions]);

    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchRecentMentions(serverUrl);
        setRefreshing(false);
    }, [serverUrl]);

    const onViewableItemsChanged = useCallback(({viewableItems}: ViewableItemsChanged) => {
        if (!viewableItems.length) {
            return;
        }

        emitPostsInViewport(Screens.MENTIONS, viewableItems);
    }, []);

    const renderEmptyList = useCallback(() => (
        <View style={styles.empty}>
            {loading ? (
                <ActivityIndicator
                    color={theme.centerChannelColor}
                    size='large'
                />
            ) : (
                <EmptyState/>
            )}
        </View>
    ), [loading, theme]);

    const renderItem = useCallback(({item}: ListRenderItemInfo<PostListItem | PostListOtherItem>) => {
        switch (item.type) {
            case 'date':
                return (
                    <DateSeparator
                        key={item.value}
                        date={getDateForDateLine(item.value)}
                        timezone={currentTimezone}
                    />
                );
            case 'post':
                return (
                    <PostWithChannelInfo
                        currentUser={currentUser}
                        appsEnabled={appsEnabled}
                        customEmojiNames={customEmojiNames}
                        key={item.value.currentPost.id}
                        location={Screens.MENTIONS}
                        post={item.value.currentPost}
                        testID='recent_mentions.post_list'
                    />
                );
            default:
                return null;
        }
    }, [appsEnabled, currentTimezone, currentUser, customEmojiNames]);

    return (
        <View
            style={styles.flex}
            testID='recent_mentions.screen'
        >
            <PostConfigProvider>
                <FlatList
                    contentContainerStyle={styles.content}
                    ListEmptyComponent={renderEmptyList()}
                    data={posts}
                    showsVerticalScrollIndicator={false}
                    indicatorStyle='black'
                    onRefresh={handleRefresh}
                    refreshing={refreshing}
                    renderItem={renderItem}
                    removeClippedSubviews={true}
                    onViewableItemsChanged={onViewableItemsChanged}
                    testID='recent_mentions.post_list.flat_list'
                />
            </PostConfigProvider>
        </View>
    );
};

export default RecentMentions;
