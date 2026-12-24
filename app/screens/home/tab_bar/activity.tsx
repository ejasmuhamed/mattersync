// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {withDatabase} from '@nozbe/watermelondb/react';
import React from 'react';
import {StyleSheet, View} from 'react-native';

import Badge from '@components/badge';
import CompassIcon from '@components/compass_icon';
import {BOTTOM_TAB_ICON_SIZE} from '@constants/view';
import {changeOpacity} from '@utils/theme';

import {withThreadCounts} from './thread_counts';

type Props = {
    isFocused: boolean;
    theme: Theme;
    threadCounts: {mentions: number; unreads: boolean};
}

const styles = StyleSheet.create({
    mentions: {
        left: 12,
    },
    unread: {
        left: 19,
        top: 4,
    },
});

export const Activity = ({isFocused, theme, threadCounts: {mentions, unreads}}: Props) => {
    return (
        <View>
            <CompassIcon
                size={BOTTOM_TAB_ICON_SIZE}
                name='at'
                color={isFocused ? theme.centerChannelColor : changeOpacity(theme.centerChannelColor, 0.48)}
            />
            <Badge
                backgroundColor={theme.buttonBg}
                borderColor={theme.centerChannelBg}
                color={theme.buttonColor}
                style={mentions ? styles.mentions : styles.unread}
                testID='tab_bar.activity.badge'
                type='Small'
                value={mentions || (unreads ? -1 : 0)}
                visible={!isFocused && (mentions > 0 || unreads)}
            />
        </View>
    );
};

export default withDatabase(withThreadCounts(Activity));
