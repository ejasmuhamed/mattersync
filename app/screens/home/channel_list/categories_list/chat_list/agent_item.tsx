// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback} from 'react';
import {Pressable, Text, View} from 'react-native';

import {buildAbsoluteUrl} from '@actions/remote/file';
import {buildProfileImageUrl} from '@actions/remote/user';
import ExpoImage from '@components/expo_image';
import FormattedText from '@components/formatted_text';
import {useServerUrl} from '@context/server';
import {useTheme} from '@context/theme';
import {usePreventDoubleTap} from '@hooks/utils';

import {AVATAR_SIZE, getChatRowStyle} from './chat_item/row_style';

import type {Agent} from './helpers';

type Props = {
    agent: Agent;
    onPress: (agent: Agent) => void;
};

const avatarStyle = {borderRadius: AVATAR_SIZE / 2, height: AVATAR_SIZE, width: AVATAR_SIZE};

/** An agent the user has no chat with yet. */
const AgentItem = ({agent, onPress}: Props) => {
    const theme = useTheme();
    const serverUrl = useServerUrl();
    const styles = getChatRowStyle(theme);
    const handlePress = usePreventDoubleTap(useCallback(() => onPress(agent), [agent, onPress]));

    return (
        <Pressable
            accessibilityRole='button'
            onPress={handlePress}
            style={({pressed}) => [styles.container, pressed && styles.pressed]}
            testID={`channel_list.agent_item.${agent.username}`}
        >
            <ExpoImage
                id={`user-${agent.id}-${agent.lastIconUpdate}`}
                source={{uri: buildAbsoluteUrl(serverUrl, buildProfileImageUrl(serverUrl, agent.id, agent.lastIconUpdate))}}
                style={avatarStyle}
            />
            <View style={styles.content}>
                <Text
                    numberOfLines={1}
                    style={styles.name}
                >
                    {agent.displayName}
                </Text>
                <FormattedText
                    id='chat_list.agent.start'
                    defaultMessage='Start a chat'
                    numberOfLines={1}
                    style={styles.hint}
                />
            </View>
        </Pressable>
    );
};

export default AgentItem;
