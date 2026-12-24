// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.
import React, {useMemo, type ComponentProps} from 'react';
import {TouchableOpacity, View} from 'react-native';

import CompassIcon from '@components/compass_icon';
import {useTheme} from '@context/theme';
import {useMarkAllThreadsAsRead} from '@hooks/mark_all_threads_as_read';
import Tabs from '@hooks/use_tabs/tabs';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';

export type Props = {
    tabsProps: ComponentProps<typeof Tabs>;
    teamId: string;
    testID: string;
    hasUnreads: boolean;
};

const getStyleSheet = makeStyleSheetFromTheme((theme) => {
    return {
        container: {
            alignItems: 'center',
            borderBottomColor: changeOpacity(theme.centerChannelColor, 0.08),
            borderBottomWidth: 1,
            flexDirection: 'row',
        },
        markAllReadIconContainer: {
            paddingHorizontal: 20,
        },
        markAllReadIcon: {
            fontSize: 28,
            lineHeight: 28,
            color: changeOpacity(theme.centerChannelColor, 0.56),
        },
        markAllReadIconDisabled: {
            opacity: 0.5,
        },
    };
});

const Header = ({tabsProps, teamId, testID, hasUnreads}: Props) => {
    const theme = useTheme();
    const styles = getStyleSheet(theme);
    const handleMarkAllAsRead = useMarkAllThreadsAsRead(teamId);

    const markAllStyle = useMemo(() => [
        styles.markAllReadIcon,
        hasUnreads ? undefined : styles.markAllReadIconDisabled,
    ], [styles, hasUnreads]);

    return (
        <View style={styles.container}>
            <Tabs {...tabsProps}/>
            <View style={styles.markAllReadIconContainer}>
                <TouchableOpacity
                    disabled={!hasUnreads}
                    onPress={handleMarkAllAsRead}
                    testID={`${testID}.mark_all_as_read.button`}
                >
                    <CompassIcon
                        name='playlist-check'
                        style={markAllStyle}
                    />
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default Header;
