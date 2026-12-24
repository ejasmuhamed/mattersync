// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React from 'react';
import {StyleSheet, View} from 'react-native';

import AddMembersBox from '@components/channel_actions/add_members_box';
import FavoriteBox from '@components/channel_actions/favorite_box';
import InfoBox from '@components/channel_actions/info_box';
import SetHeaderBox from '@components/channel_actions/set_header_box';
import {General, Permissions} from '@constants';
import {isDefaultChannel, isDMorGM} from '@utils/channel';
import {hasPermission} from '@utils/role';

import type ChannelModel from '@typings/database/models/servers/channel';
import type RoleModel from '@typings/database/models/servers/role';

type Props = {
    channel: ChannelModel;
    managementDenied: boolean;
    roles: RoleModel[];
}

const styles = StyleSheet.create({
    container: {
        alignSelf: 'center',
        flexDirection: 'row',
        gap: 8,
        marginBottom: 12,
        marginTop: 20,
        maxWidth: 400,
        paddingHorizontal: 16,
        width: '100%',
    },
});

/** Shortcuts at the start of a chat. */
const ChatActions = ({channel, managementDenied, roles}: Props) => {
    const isDirect = isDMorGM(channel);
    const isOpen = channel.type === General.OPEN_CHANNEL;
    const canManage = !isDirect && channel.deleteAt === 0 && !managementDenied;
    const canAddMembers = canManage && !isDefaultChannel(channel) &&
        hasPermission(roles, isOpen ? Permissions.MANAGE_PUBLIC_CHANNEL_MEMBERS : Permissions.MANAGE_PRIVATE_CHANNEL_MEMBERS);
    const canSetHeader = isDirect || (canManage &&
        hasPermission(roles, isOpen ? Permissions.MANAGE_PUBLIC_CHANNEL_PROPERTIES : Permissions.MANAGE_PRIVATE_CHANNEL_PROPERTIES));

    return (
        <View style={styles.container}>
            {canAddMembers &&
            <AddMembersBox
                channelId={channel.id}
                inModal={false}
                isRaised={true}
                testID='channel_post_list.intro_options.add_members.action'
            />
            }
            {canSetHeader &&
            <SetHeaderBox
                channelId={channel.id}
                isRaised={true}
                testID='channel_post_list.intro_options.set_header.action'
            />
            }
            {isDirect &&
            <FavoriteBox
                channelId={channel.id}
                isRaised={true}
                testID='channel_post_list.intro_options'
            />
            }
            <InfoBox
                channelId={channel.id}
                isRaised={true}
                testID='channel_post_list.intro_options.channel_info.action'
            />
        </View>
    );
};

export default ChatActions;
