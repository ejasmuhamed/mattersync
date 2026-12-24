// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useEffect, useState} from 'react';
import {ActivityIndicator, DeviceEventEmitter, StyleSheet} from 'react-native';

import {fetchProfilesInChannel} from '@actions/remote/user';
import {Events} from '@constants';
import {useServerUrl} from '@context/server';
import {useTheme} from '@context/theme';
import EphemeralStore from '@store/ephemeral_store';
import {isDMorGM} from '@utils/channel';

import ChatActions from './chat_actions';

import type ChannelModel from '@typings/database/models/servers/channel';
import type ChannelMembershipModel from '@typings/database/models/servers/channel_membership';
import type RoleModel from '@typings/database/models/servers/role';

type Props = {
    channel?: ChannelModel;
    currentUserId: string;
    managementDenied: boolean;
    members: ChannelMembershipModel[];
    roles: RoleModel[];
}

const SPINNER_DELAY = 500;

const styles = StyleSheet.create({
    spinner: {
        marginVertical: 24,
    },
});

/** The oldest end of a chat: a spinner while messages load, then the chat's shortcuts. */
const HistoryFooter = ({channel, currentUserId, managementDenied, members, roles}: Props) => {
    const theme = useTheme();
    const serverUrl = useServerUrl();
    const channelId = channel?.id || '';
    const [fetching, setFetching] = useState(EphemeralStore.isLoadingMessagesForChannel(serverUrl, channelId));
    const [showSpinner, setShowSpinner] = useState(false);

    useEffect(() => {
        // Direct chats show the other people's names and pictures, which may not be on the device yet.
        if (channel && isDMorGM(channel) && !members.some((member) => member.userId !== currentUserId)) {
            fetchProfilesInChannel(serverUrl, channel.id, currentUserId, undefined, false);
        }

        // Once per chat, not every time its members change.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [serverUrl, channelId]);

    useEffect(() => {
        const listener = DeviceEventEmitter.addListener(Events.LOADING_CHANNEL_POSTS, ({serverUrl: eventServerUrl, channelId: eventChannelId, value}) => {
            if (eventServerUrl === serverUrl && eventChannelId === channelId) {
                setFetching(value);
            }
        });

        // A load that ended between the render and this subscription was not heard, so re-read it.
        setFetching(EphemeralStore.isLoadingMessagesForChannel(serverUrl, channelId));

        return () => listener.remove();
    }, [serverUrl, channelId]);

    useEffect(() => {
        if (!fetching) {
            setShowSpinner(false);
            return undefined;
        }

        const timeout = setTimeout(() => setShowSpinner(true), SPINNER_DELAY);
        return () => clearTimeout(timeout);
    }, [fetching]);

    if (showSpinner) {
        return (
            <ActivityIndicator
                color={theme.centerChannelColor}
                size='small'
                style={styles.spinner}
            />
        );
    }

    if (!channel) {
        return null;
    }

    return (
        <ChatActions
            channel={channel}
            managementDenied={managementDenied}
            roles={roles}
        />
    );
};

export default HistoryFooter;
