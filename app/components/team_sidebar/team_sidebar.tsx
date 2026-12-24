// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useEffect} from 'react';
import {View} from 'react-native';
import Animated, {useAnimatedStyle, useSharedValue, withTiming} from 'react-native-reanimated';

import {TEAM_SIDEBAR_WIDTH} from '@constants/view';
import {useTheme} from '@context/theme';
import {makeStyleSheetFromTheme} from '@utils/theme';

import AddTeam from './add_team';
import TeamList from './team_list';

type Props = {
    canJoinOtherTeams: boolean;
    hasMoreThanOneTeam: boolean;
}

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => {
    return {
        container: {
            width: TEAM_SIDEBAR_WIDTH,
            height: '100%',
            backgroundColor: theme.sidebarBg,
            paddingTop: 10,
        },
        listContainer: {
            backgroundColor: theme.sidebarHeaderBg,
            borderTopRightRadius: 12,
            flex: 1,
        },
    };
});

export default function TeamSidebar({canJoinOtherTeams, hasMoreThanOneTeam}: Props) {
    const initialWidth = hasMoreThanOneTeam ? TEAM_SIDEBAR_WIDTH : 0;
    const width = useSharedValue(initialWidth);
    const theme = useTheme();
    const styles = getStyleSheet(theme);

    const transform = useAnimatedStyle(() => {
        return {
            width: withTiming(width.value, {duration: 350}),
        };
    }, []);

    useEffect(() => {
        width.value = hasMoreThanOneTeam ? TEAM_SIDEBAR_WIDTH : 0;

    // Update the shared value only when the hasMoreThanOneTeam changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [hasMoreThanOneTeam]);

    return (
        <Animated.View style={[styles.container, transform]}>
            <View style={styles.listContainer}>
                <TeamList testID='team_sidebar.team_list'/>
                {canJoinOtherTeams && (
                    <AddTeam/>
                )}
            </View>
        </Animated.View>
    );
}
