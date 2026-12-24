// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React from 'react';
import {View} from 'react-native';

import CompassIcon from '@components/compass_icon';
import FormattedTime from '@components/formatted_time';
import {usePostConfig} from '@context/post_config';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';
import {getUserTimezone} from '@utils/user';

import type UserModel from '@typings/database/models/servers/user';

type Props = {
    createAt: number;
    currentUser?: UserModel;
    isInline: boolean;
    isOwn: boolean;
    isPending: boolean;
    isPinned: boolean;
    isSaved: boolean;
    showTime: boolean;
    theme: Theme;
};

const ICON_SIZE = 12;

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-end',
        flexShrink: 0,
        gap: 3,
    },
    inline: {
        marginLeft: 8,
        marginBottom: -1,
    },
    time: {
        color: changeOpacity(theme.centerChannelColor, 0.64),
        ...typography('Body', 25),
    },
}));

const BubbleMeta = ({createAt, currentUser, isInline, isOwn, isPending, isPinned, isSaved, showTime, theme}: Props) => {
    const {isMilitaryTime} = usePostConfig();
    const styles = getStyleSheet(theme);
    const iconColor = changeOpacity(theme.centerChannelColor, 0.64);

    return (
        <View style={[styles.container, isInline && styles.inline]}>
            {isPinned && (
                <CompassIcon
                    name='pin'
                    size={ICON_SIZE}
                    color={iconColor}
                    testID='post_bubble.pinned'
                />
            )}
            {isSaved && (
                <CompassIcon
                    name='bookmark'
                    size={ICON_SIZE}
                    color={iconColor}
                    testID='post_bubble.saved'
                />
            )}
            {showTime && (
                <FormattedTime
                    timezone={getUserTimezone(currentUser)}
                    isMilitaryTime={isMilitaryTime}
                    value={createAt}
                    style={styles.time}
                    testID='post_header.date_time'
                />
            )}
            {isOwn && (
                <CompassIcon
                    name={isPending ? 'clock-outline' : 'check'}
                    size={ICON_SIZE}
                    color={iconColor}
                    testID={isPending ? 'post_bubble.pending' : 'post_bubble.sent'}
                />
            )}
        </View>
    );
};

export default BubbleMeta;
