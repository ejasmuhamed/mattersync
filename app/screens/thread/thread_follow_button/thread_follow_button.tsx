// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback} from 'react';
import {defineMessages, useIntl} from 'react-intl';
import {StyleSheet, View} from 'react-native';

import {updateThreadFollowing} from '@actions/remote/thread';
import NavigationButton from '@components/navigation_button';
import {useServerUrl} from '@context/server';
import {useTheme} from '@context/theme';
import {usePreventDoubleTap} from '@hooks/utils';
import {changeOpacity} from '@utils/theme';

type Props = {
    isFollowing: boolean;
    teamId: string;
    threadId: string;
};

const styles = StyleSheet.create({
    container: {
        marginRight: 8,
    },
});

const messages = defineMessages({
    follow: {
        id: 'threads.followThread',
        defaultMessage: 'Follow Thread',
    },
    unfollow: {
        id: 'threads.unfollowThread',
        defaultMessage: 'Unfollow Thread',
    },
});

function ThreadFollow({isFollowing, teamId, threadId}: Props) {
    const intl = useIntl();
    const theme = useTheme();
    const serverUrl = useServerUrl();

    const onPress = usePreventDoubleTap(useCallback(() => {
        updateThreadFollowing(serverUrl, teamId, threadId, !isFollowing, false);
    }, [isFollowing, serverUrl, teamId, threadId]));

    if (!threadId) {
        return null;
    }

    return (
        <View style={styles.container}>
            <NavigationButton
                accessibilityLabel={intl.formatMessage(isFollowing ? messages.unfollow : messages.follow)}
                color={isFollowing ? theme.buttonBg : changeOpacity(theme.centerChannelColor, 0.72)}
                iconName={isFollowing ? 'message-check' : 'message-plus-outline'}
                iconSize={24}
                onPress={onPress}
                testID={isFollowing ? 'thread.following_thread.button' : 'thread.follow_thread.button'}
            />
        </View>
    );
}

export default ThreadFollow;
