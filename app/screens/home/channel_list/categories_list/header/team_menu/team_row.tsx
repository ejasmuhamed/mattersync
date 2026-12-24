// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback} from 'react';
import {Pressable, type PressableStateCallbackType, Text, View} from 'react-native';

import {handleTeamChange} from '@actions/remote/team';
import Badge from '@components/badge';
import CompassIcon from '@components/compass_icon';
import TeamIcon from '@components/team_sidebar/team_list/team_item/team_icon';
import {useServerUrl} from '@context/server';
import {useTheme} from '@context/theme';
import {usePreventDoubleTap} from '@hooks/utils';
import PerformanceMetricsManager from '@managers/performance_metrics_manager';
import {dismissBottomSheet} from '@screens/navigation';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

import type TeamModel from '@typings/database/models/servers/team';

type Props = {
    team?: TeamModel;
    hasUnreads: boolean;
    mentionCount: number;
    selected: boolean;
}

export const TEAM_ROW_HEIGHT = 56;

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    row: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: 12,
        height: TEAM_ROW_HEIGHT,
    },
    pressed: {
        opacity: 0.72,
    },
    icon: {
        height: 40,
        width: 40,
    },
    name: {
        ...typography('Body', 200),
        color: theme.centerChannelColor,
        flex: 1,
    },
    highlighted: {
        ...typography('Body', 200, 'SemiBold'),
    },
    badge: {
        left: 0,
        position: 'relative',
        top: 0,
        alignSelf: 'center',
    },
}));

const TeamRow = ({team, hasUnreads, mentionCount, selected}: Props) => {
    const theme = useTheme();
    const styles = getStyleSheet(theme);
    const serverUrl = useServerUrl();
    const teamId = team?.id;

    const onPress = usePreventDoubleTap(useCallback(async () => {
        await dismissBottomSheet();
        if (teamId && !selected) {
            PerformanceMetricsManager.startMetric('mobile_team_switch');
            handleTeamChange(serverUrl, teamId);
        }
    }, [selected, serverUrl, teamId]));

    const rowStyle = useCallback(({pressed}: PressableStateCallbackType) => [styles.row, pressed && styles.pressed], [styles]);

    if (!team) {
        return null;
    }

    const testID = `team_menu.team.${team.id}`;
    const hasBadge = !selected && (hasUnreads || mentionCount > 0);

    return (
        <Pressable
            accessibilityRole='button'
            accessibilityState={{selected}}
            onPress={onPress}
            style={rowStyle}
            testID={testID}
        >
            <View style={styles.icon}>
                <TeamIcon
                    backgroundColor={changeOpacity(theme.centerChannelColor, 0.08)}
                    displayName={team.displayName}
                    id={team.id}
                    lastIconUpdate={team.lastTeamIconUpdatedAt}
                    selected={false}
                    smallText={true}
                    testID={`${testID}.icon`}
                    textColor={theme.centerChannelColor}
                />
            </View>
            <Text
                numberOfLines={1}
                style={[styles.name, (selected || hasBadge) && styles.highlighted]}
            >
                {team.displayName}
            </Text>
            <Badge
                backgroundColor={theme.buttonBg}
                color={theme.buttonColor}
                style={styles.badge}
                testID={`${testID}.badge`}
                value={mentionCount || -1}
                visible={hasBadge}
            />
            {selected && (
                <CompassIcon
                    color={theme.buttonBg}
                    name='check'
                    size={24}
                    testID={`${testID}.selected`}
                />
            )}
        </Pressable>
    );
};

export default TeamRow;
