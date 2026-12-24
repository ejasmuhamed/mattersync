// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React from 'react';
import {defineMessages} from 'react-intl';
import {Text, View} from 'react-native';

import CompassIcon, {type CompassIconName} from '@components/compass_icon';
import FormattedText from '@components/formatted_text';
import RemoveMarkdown from '@components/remove_markdown';
import {useTheme} from '@context/theme';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

import type {PreviewAttachment} from '../helpers';

export type Preview = {
    attachment?: PreviewAttachment;
    authorId: string;
    authorName: string;
    isPending: boolean;
    text: string;
};

const ICON_SIZE = 16;

const icons: Record<PreviewAttachment, CompassIconName> = {
    voice: 'microphone',
    image: 'image-outline',
    video: 'video-outline',
    file: 'file-text-outline',
    burn_on_read: 'fire',
};

const messages = defineMessages({
    voice: {id: 'chat_list.preview.voice', defaultMessage: 'Voice message'},
    image: {id: 'chat_list.preview.image', defaultMessage: 'Photo'},
    video: {id: 'chat_list.preview.video', defaultMessage: 'Video'},
    file: {id: 'chat_list.preview.file', defaultMessage: 'File'},
    burn_on_read: {id: 'chat_list.preview.burn_on_read', defaultMessage: 'Burn-on-read message'},
});

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    container: {
        alignItems: 'center',
        flex: 1,
        flexDirection: 'row',
        gap: 4,
        overflow: 'hidden',
    },
    text: {
        color: changeOpacity(theme.centerChannelColor, 0.64),
        ...typography('Body', 100),
    },
    author: {
        flexShrink: 0,
        maxWidth: '45%',
    },
    draft: {
        color: theme.errorTextColor,
    },
    message: {
        flex: 1,
    },
}));

type Props = {
    draft: string;
    isOwn: boolean;
    preview?: Preview;
    showAuthor: boolean;
    testID: string;
}

const ChatPreview = ({draft, isOwn, preview, showAuthor, testID}: Props) => {
    const theme = useTheme();
    const styles = getStyleSheet(theme);
    const iconColor = changeOpacity(theme.centerChannelColor, 0.56);

    if (draft) {
        return (
            <View
                style={styles.container}
                testID={`${testID}.draft`}
            >
                <FormattedText
                    id='chat_list.preview.draft'
                    defaultMessage='Draft:'
                    style={[styles.text, styles.draft]}
                />
                <Text
                    numberOfLines={1}
                    style={[styles.text, styles.message]}
                >
                    {draft}
                </Text>
            </View>
        );
    }

    if (!preview) {
        return <View style={styles.container}/>;
    }

    const {attachment, authorName, isPending, text} = preview;
    return (
        <View
            style={styles.container}
            testID={testID}
        >
            {isOwn && (
                <CompassIcon
                    name={isPending ? 'clock-outline' : 'check'}
                    size={ICON_SIZE}
                    color={iconColor}
                />
            )}
            {!isOwn && showAuthor && (
                <Text
                    numberOfLines={1}
                    style={[styles.text, styles.author]}
                >
                    {`${authorName}:`}
                </Text>
            )}
            {attachment && (
                <CompassIcon
                    name={icons[attachment]}
                    size={ICON_SIZE}
                    color={iconColor}
                />
            )}
            {attachment && !text && (
                <FormattedText
                    {...messages[attachment]}
                    style={styles.text}
                />
            )}
            {Boolean(text) && (

                // Mentions, links and symbols each render as their own text, which stack unless they share a parent.
                <Text
                    ellipsizeMode='tail'
                    numberOfLines={1}
                    style={[styles.text, styles.message]}
                >
                    <RemoveMarkdown
                        baseStyle={styles.text}
                        enableCodeSpan={true}
                        enableEmoji={true}
                        value={text}
                    />
                </Text>
            )}
        </View>
    );
};

export default ChatPreview;
