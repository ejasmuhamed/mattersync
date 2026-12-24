// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useState} from 'react';
import {useIntl} from 'react-intl';
import {Text} from 'react-native';

import FormattedMarkdownText from '@components/formatted_markdown_text';
import FormattedText from '@components/formatted_text';
import Markdown from '@components/markdown';
import {secureGetFromRecord} from '@utils/types';

import {getSystemNoticeTextStyle} from '../post/bubble/system_notice';

import {postTypeMessages, systemMessages} from './messages';

import type {AvailableScreens} from '@typings/screens/navigation';

type LastUsersProps = {
    actor: string;
    channelId?: string;
    location: AvailableScreens;
    postType: string;
    usernames: string[];
    theme: Theme;
}

const LastUsers = ({actor, channelId, location, postType, theme, usernames}: LastUsersProps) => {
    const [expanded, setExpanded] = useState(false);
    const intl = useIntl();
    const style = getSystemNoticeTextStyle(theme);

    const onPress = () => {
        setExpanded(true);
    };

    if (expanded) {
        const lastIndex = usernames.length - 1;
        const lastUser = usernames[lastIndex];
        const expandedMessage = secureGetFromRecord(postTypeMessages, postType)?.many_expanded;

        // We default to empty string, but this should never happen
        const formattedMessage = expandedMessage ? intl.formatMessage(expandedMessage, {
            users: usernames.slice(0, lastIndex).join(', '),
            lastUser,
            actor,
        }) : '';

        return (
            <Markdown
                baseTextStyle={style.text}
                channelId={channelId}
                location={location}
                value={formattedMessage}
                theme={theme}
            />
        );
    }

    const firstUser = usernames[0];
    const numOthers = usernames.length - 1;

    const message = secureGetFromRecord(systemMessages, postType);

    return (
        <Text>
            <FormattedMarkdownText
                channelId={channelId}
                id={'last_users_message.first'}
                defaultMessage={'{firstUser} and '}
                location={location}
                values={{firstUser}}
                baseTextStyle={style.text}
                style={style.text}
            />
            <Text>{' '}</Text>
            <Text
                onPress={onPress}
                style={style.link}
            >
                <FormattedText
                    id={'last_users_message.others'}
                    defaultMessage={'{numOthers} others '}
                    values={{numOthers}}
                />
            </Text>
            <FormattedMarkdownText
                channelId={channelId}
                id={message?.id || ''}
                defaultMessage={message?.defaultMessage || ''}
                location={location}
                values={{actor}}
                baseTextStyle={style.text}
                style={style.text}
            />
        </Text>
    );
};

export default LastUsers;
