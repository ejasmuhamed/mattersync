// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback} from 'react';
import {StyleSheet} from 'react-native';

import {handleTeamChange} from '@actions/remote/team';
import Badge from '@components/badge';
import {getChatAvatarColors} from '@components/chat_avatar/colors';
import CompassIcon from '@components/compass_icon';
import TeamIcon from '@components/team_sidebar/team_list/team_item/team_icon';
import {useServerUrl} from '@context/server';
import {useTheme} from '@context/theme';
import PerformanceMetricsManager from '@managers/performance_metrics_manager';
import {dismissBottomSheet} from '@screens/navigation';

import MenuCard from './menu_card';

import type TeamModel from '@typings/database/models/servers/team';

type Props = {
    team?: TeamModel;
    hasUnreads: boolean;
    mentionCount: number;
    selected: boolean;
}

const styles = StyleSheet.create({
    badge: {
        alignSelf: 'center',
        left: 0,
        position: 'relative',
        top: 0,
    },
});

const TeamCard = ({team, hasUnreads, mentionCount, selected}: Props) => {
    const theme = useTheme();
    const serverUrl = useServerUrl();
    const teamId = team?.id;

    const onPress = useCallback(async () => {
        await dismissBottomSheet();
        if (teamId && !selected) {
            PerformanceMetricsManager.startMetric('mobile_team_switch');
            handleTeamChange(serverUrl, teamId);
        }
    }, [selected, serverUrl, teamId]);

    if (!team) {
        return null;
    }

    const testID = `team_menu.team.${team.id}`;

    const colors = getChatAvatarColors(team.id, theme);

    const corner = selected ? (
        <CompassIcon
            color={theme.buttonBg}
            name='check-circle'
            size={24}
            testID={`${testID}.selected`}
        />
    ) : (
        <Badge
            backgroundColor={theme.buttonBg}
            color={theme.buttonColor}
            style={styles.badge}
            testID={`${testID}.badge`}
            value={mentionCount || -1}
            visible={hasUnreads || mentionCount > 0}
        />
    );

    return (
        <MenuCard
            corner={corner}
            icon={(
                <TeamIcon
                    backgroundColor={colors.background}
                    displayName={team.displayName}
                    id={team.id}
                    lastIconUpdate={team.lastTeamIconUpdatedAt}
                    selected={false}
                    smallText={true}
                    testID={`${testID}.icon`}
                    textColor={colors.icon}
                />
            )}
            onPress={onPress}
            selected={selected}
            testID={testID}
            title={team.displayName}
        />
    );
};

export default TeamCard;
