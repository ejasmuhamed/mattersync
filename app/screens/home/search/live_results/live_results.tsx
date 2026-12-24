// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useEffect, useMemo, useState} from 'react';
import {Pressable, View} from 'react-native';

import {getPosts} from '@actions/local/post';
import {searchPosts} from '@actions/remote/search';
import FormattedText from '@components/formatted_text';
import Loading from '@components/loading';
import PostWithChannelInfo from '@components/post_with_channel_info';
import {Screens} from '@constants';
import {PostConfigProvider} from '@context/post_config';
import {useServerUrl} from '@context/server';
import {useTheme} from '@context/theme';
import {convertSearchTermToRegex, parseSearchTerms} from '@utils/markdown';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

import ChannelMatches from '../channel_matches';
import {canSearchWhileTyping, getSearchParams} from '../utils';

import type PostModel from '@typings/database/models/servers/post';
import type UserModel from '@typings/database/models/servers/user';

const MAX_MESSAGES = 10;
const TYPING_DELAY = 500;

// The screen's padding, which message rows already have themselves.
const SCREEN_PADDING = 18;

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    title: {
        color: theme.centerChannelColor,
        paddingVertical: 12,
        ...typography('Heading', 300, 'SemiBold'),
    },
    messages: {
        marginHorizontal: -SCREEN_PADDING,
    },
    loading: {
        paddingVertical: 24,
    },
    empty: {
        color: changeOpacity(theme.centerChannelColor, 0.64),
        ...typography('Body', 200),
    },
    more: {
        alignItems: 'center',
        paddingVertical: 16,
    },
    pressed: {
        opacity: 0.72,
    },
    moreText: {
        color: theme.linkColor,
        ...typography('Body', 200, 'SemiBold'),
    },
}));

type Props = {
    appsEnabled: boolean;
    currentUser?: UserModel;
    customEmojiNames: string[];
    onShowAll: () => void;
    searchValue: string;
    teamId: string;
};

type Found = {posts: PostModel[]; searchValue: string; teamId: string; total: number};

/** Channels, people and messages for what is typed so far. */
const LiveResults = ({appsEnabled, currentUser, customEmojiNames, onShowAll, searchValue, teamId}: Props) => {
    const theme = useTheme();
    const styles = getStyleSheet(theme);
    const serverUrl = useServerUrl();
    const [found, setFound] = useState<Found>();
    const canSearch = canSearchWhileTyping(searchValue);

    useEffect(() => {
        if (!canSearch) {
            return undefined;
        }

        let cancelled = false;
        const timeout = setTimeout(async () => {
            const {order = []} = await searchPosts(serverUrl, teamId, getSearchParams(searchValue));
            const posts = order.length && !cancelled ? await getPosts(serverUrl, order.slice(0, MAX_MESSAGES), 'desc') : [];
            if (!cancelled) {
                setFound({posts, searchValue, teamId, total: order.length});
            }
        }, TYPING_DELAY);

        return () => {
            cancelled = true;
            clearTimeout(timeout);
        };
    }, [canSearch, searchValue, serverUrl, teamId]);

    const searchPatterns = useMemo(
        () => parseSearchTerms(found?.searchValue ?? '')?.map(convertSearchTermToRegex),
        [found?.searchValue],
    );
    const isUpToDate = found?.searchValue === searchValue && found.teamId === teamId;

    let messages;
    if (found?.posts.length) {
        // The previous messages stay up while the next ones load, so the list does not blink on every letter.
        messages = (
            <View style={styles.messages}>
                <PostConfigProvider>
                    {currentUser && found.posts.map((post) => (
                        <PostWithChannelInfo
                            key={post.id}
                            appsEnabled={appsEnabled}
                            currentUser={currentUser}
                            customEmojiNames={customEmojiNames}
                            location={Screens.SEARCH}
                            post={post}
                            searchPatterns={searchPatterns}
                            testID='search.live_results.post'
                        />
                    ))}
                </PostConfigProvider>
            </View>
        );
    } else if (isUpToDate) {
        messages = (
            <FormattedText
                id='mobile.search.no_messages'
                defaultMessage='No messages found'
                style={styles.empty}
                testID='search.live_results.no_messages'
            />
        );
    } else {
        messages = (
            <Loading
                color={theme.buttonBg}
                containerStyle={styles.loading}
            />
        );
    }

    return (
        <View testID='search.live_results'>
            <ChannelMatches searchValue={searchValue}/>
            {canSearch &&
            <>
                <FormattedText
                    id='screen.search.header.messages'
                    defaultMessage='Messages'
                    style={styles.title}
                />
                {messages}
                <Pressable
                    accessibilityRole='button'
                    onPress={onShowAll}
                    style={({pressed}) => [styles.more, pressed && styles.pressed]}
                    testID='search.live_results.show_all'
                >
                    <FormattedText
                        id='mobile.search.show_all'
                        defaultMessage='Show all messages and files'
                        style={styles.moreText}
                    />
                </Pressable>
            </>
            }
        </View>
    );
};

export default LiveResults;
