// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useMemo} from 'react';
import {View} from 'react-native';

import DmAvatar from '@components/channel_icon/dm_avatar';
import CompassIcon, {type CompassIconName} from '@components/compass_icon';
import {General} from '@constants';
import {useTheme} from '@context/theme';
import {makeStyleSheetFromTheme} from '@utils/theme';

import {getChatAvatarColors} from './colors';

import type ChannelModel from '@typings/database/models/servers/channel';

type Props = {
    channel: ChannelModel;
    showStatus?: boolean;
    size: number;
};

const getStyleSheet = makeStyleSheetFromTheme(() => ({
    circle: {
        alignItems: 'center',
        justifyContent: 'center',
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

/** The round picture of a chat: the other person's photo in a direct message, an icon otherwise. */
const ChatAvatar = ({channel, showStatus = true, size}: Props) => {
    const theme = useTheme();
    const styles = getStyleSheet(theme);
    const sizeStyle = useMemo(() => ({borderRadius: size / 2, height: size, width: size}), [size]);

    if (channel.type === General.DM_CHANNEL && !channel.deleteAt) {
        return (
            <DmAvatar
                channelName={channel.name}
                isOnCenterBg={true}
                showStatus={showStatus}
                size={size}
                statusStyle={styles.status}
            />
        );
    }

    const colors = getChatAvatarColors(channel.id, theme);

    return (
        <View style={[styles.circle, sizeStyle, {backgroundColor: colors.background}]}>
            <CompassIcon
                name={getIconName(channel)}
                size={size / 2}
                color={colors.icon}
            />
        </View>
    );
};

export default ChatAvatar;
