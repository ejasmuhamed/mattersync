// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback} from 'react';
import {useIntl} from 'react-intl';
import {Pressable, Text, View} from 'react-native';

import CustomStatus from '@components/channel_item/custom_status';
import CompassIcon from '@components/compass_icon';
import {General} from '@constants';
import {useTheme} from '@context/theme';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';
import {getUserIdFromChannelName} from '@utils/user';

import ChatAvatar from './chat_avatar';
import ChatPreview, {type Preview} from './chat_preview';
import ChatTime from './chat_time';

import type ChannelModel from '@typings/database/models/servers/channel';

const MAX_COUNT = 99;

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    container: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: 12,
        paddingHorizontal: 16,
        paddingVertical: 10,
    },
    pressed: {
        backgroundColor: changeOpacity(theme.centerChannelColor, 0.08),
    },
    content: {
        flex: 1,
        gap: 2,
    },
    row: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: 6,
        minHeight: 22,
    },
    nameContainer: {
        alignItems: 'center',
        flex: 1,
        flexDirection: 'row',
        gap: 4,
    },
    name: {
        color: theme.centerChannelColor,
        flexShrink: 1,
        ...typography('Body', 200, 'SemiBold'),
    },
    time: {
        color: changeOpacity(theme.centerChannelColor, 0.56),
        ...typography('Body', 75),
    },
    timeUnread: {
        color: theme.linkColor,
        ...typography('Body', 75, 'SemiBold'),
    },
    badge: {
        alignItems: 'center',
        backgroundColor: changeOpacity(theme.centerChannelColor, 0.4),
        borderRadius: 10,
        height: 20,
        justifyContent: 'center',
        minWidth: 20,
        paddingHorizontal: 6,
    },
    badgeMention: {
        backgroundColor: theme.buttonBg,
    },
    badgeText: {
        color: theme.centerChannelBg,
        ...typography('Body', 25, 'SemiBold'),
    },
    badgeMentionText: {
        color: theme.buttonColor,
    },
    muted: {
        opacity: 0.56,
    },
}));

type Props = {
    channel: ChannelModel;
    currentUserId: string;
    draft: string;
    hasCall: boolean;
    isMilitaryTime: boolean;
    isMuted: boolean;
    isUnread: boolean;
    lastPostAt: number;
    mentionsCount: number;
    messageCount: number;
    onPress: (channel: ChannelModel) => void;
    preview?: Preview;
    timezone: UserTimezone | string;
}

const ChatItem = ({
    channel, currentUserId, draft, hasCall, isMilitaryTime, isMuted, isUnread, lastPostAt,
    mentionsCount, messageCount, onPress, preview, timezone,
}: Props) => {
    const {formatMessage} = useIntl();
    const theme = useTheme();
    const styles = getStyleSheet(theme);
    const testID = `channel_list.chat_item.${channel.name}`;
    const isDM = channel.type === General.DM_CHANNEL;
    const teammateId = isDM ? getUserIdFromChannelName(currentUserId, channel.name) : undefined;
    const showUnread = mentionsCount > 0 || (isUnread && !isMuted);
    const count = mentionsCount || messageCount;

    let displayName = channel.displayName;
    if (teammateId === currentUserId) {
        displayName = formatMessage({id: 'channel_header.directchannel.you', defaultMessage: '{displayName} (you)'}, {displayName});
    }

    const handlePress = useCallback(() => onPress(channel), [channel, onPress]);

    return (
        <Pressable
            accessibilityRole='button'
            onPress={handlePress}
            style={({pressed}) => [styles.container, pressed && styles.pressed]}
            testID={testID}
        >
            <ChatAvatar channel={channel}/>
            <View style={[styles.content, isMuted && !showUnread && styles.muted]}>
                <View style={styles.row}>
                    <View style={styles.nameContainer}>
                        <Text
                            numberOfLines={1}
                            style={styles.name}
                            testID={`${testID}.display_name`}
                        >
                            {displayName}
                        </Text>
                        {teammateId && <CustomStatus userId={teammateId}/>}
                    </View>
                    <ChatTime
                        isMilitaryTime={isMilitaryTime}
                        style={[styles.time, showUnread && styles.timeUnread]}
                        testID={`${testID}.time`}
                        timezone={timezone}
                        value={lastPostAt}
                    />
                </View>
                <View style={styles.row}>
                    <ChatPreview
                        draft={draft}
                        isOwn={preview?.authorId === currentUserId}
                        preview={preview}
                        showAuthor={!isDM}
                        testID={`${testID}.preview`}
                    />
                    {hasCall && (
                        <CompassIcon
                            name='phone-in-talk'
                            size={16}
                            color={theme.onlineIndicator}
                        />
                    )}
                    {isMuted && (
                        <CompassIcon
                            name='bell-off-outline'
                            size={16}
                            color={changeOpacity(theme.centerChannelColor, 0.56)}
                        />
                    )}
                    {showUnread && (
                        <View
                            style={[styles.badge, (mentionsCount > 0) && styles.badgeMention]}
                            testID={`${testID}.badge`}
                        >
                            {count > 0 && (
                                <Text style={[styles.badgeText, (mentionsCount > 0) && styles.badgeMentionText]}>
                                    {count > MAX_COUNT ? `${MAX_COUNT}+` : count}
                                </Text>
                            )}
                        </View>
                    )}
                </View>
            </View>
        </Pressable>
    );
};

export default ChatItem;
