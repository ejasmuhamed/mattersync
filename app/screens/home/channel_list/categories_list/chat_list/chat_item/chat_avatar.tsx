// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React from 'react';
import {View} from 'react-native';

import DmAvatar from '@components/channel_icon/dm_avatar';
import CompassIcon, {type CompassIconName} from '@components/compass_icon';
import {General} from '@constants';
import {useTheme} from '@context/theme';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';

import type ChannelModel from '@typings/database/models/servers/channel';

export const AVATAR_SIZE = 52;

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    circle: {
        alignItems: 'center',
        backgroundColor: changeOpacity(theme.buttonBg, 0.12),
        borderRadius: AVATAR_SIZE / 2,
        height: AVATAR_SIZE,
        justifyContent: 'center',
        width: AVATAR_SIZE,
    },

    // The default offset suits small avatars; on one this size it leaves the dot outside the circle.
    status: {
        borderWidth: 2,
        bottom: -1,
        right: -1,
    },
}));

const getIconName = (channel: ChannelModel): CompassIconName => {
    if (channel.deleteAt) {
        return 'archive-outline';
    }
    if (channel.type === General.GM_CHANNEL) {
        return 'account-multiple-outline';
    }
    if (channel.shared) {
        return channel.type === General.PRIVATE_CHANNEL ? 'circle-multiple-outline-lock' : 'circle-multiple-outline';
    }
    return channel.type === General.PRIVATE_CHANNEL ? 'lock-outline' : 'globe';
};

const ChatAvatar = ({channel}: {channel: ChannelModel}) => {
    const theme = useTheme();
    const styles = getStyleSheet(theme);

    if (channel.type === General.DM_CHANNEL && !channel.deleteAt) {
        return (
            <DmAvatar
                channelName={channel.name}
                isOnCenterBg={true}
                size={AVATAR_SIZE}
                statusStyle={styles.status}
            />
        );
    }

    return (
        <View style={styles.circle}>
            <CompassIcon
                name={getIconName(channel)}
                size={26}
                color={theme.linkColor}
            />
        </View>
    );
};

export default ChatAvatar;
