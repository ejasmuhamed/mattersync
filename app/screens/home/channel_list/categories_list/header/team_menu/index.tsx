// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {BottomSheetScrollView} from '@gorhom/bottom-sheet';
import React, {useCallback, useState} from 'react';
import {useIntl} from 'react-intl';
import {Text, View} from 'react-native';

import SlideUpPanelItem from '@components/slide_up_panel_item';
import {useServerUrl} from '@context/server';
import {useTheme} from '@context/theme';
import {dismissBottomSheet} from '@screens/navigation';
import {addNewServer} from '@utils/server';
import {confirmLeaveTeam, openJoinTeamModal} from '@utils/team_menu';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

import {AddCard} from './menu_card';
import ServerCard from './server_card';
import ServerOptions from './server_options';
import TeamSwitcher from './team_switcher';

import type ServersModel from '@typings/database/models/app/servers';

type Props = {
    canJoinOtherTeams: boolean;
    hasMoreThanOneTeam: boolean;
    currentTeamId: string;
    currentTeamDisplayName: string;

    /** The servers to choose from, or none when the user can't use other servers. */
    servers: ServersModel[];
}

export const SECTION_TITLE_HEIGHT = 36;

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    title: {
        ...typography('Body', 100, 'SemiBold'),
        color: changeOpacity(theme.centerChannelColor, 0.64),
        height: SECTION_TITLE_HEIGHT,
        paddingTop: 8,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginHorizontal: -6,
    },
}));

const TeamMenu = ({canJoinOtherTeams, hasMoreThanOneTeam, currentTeamId, currentTeamDisplayName, servers}: Props) => {
    const intl = useIntl();
    const serverUrl = useServerUrl();
    const theme = useTheme();
    const styles = getStyleSheet(theme);
    const [optionsServer, setOptionsServer] = useState<ServersModel>();

    const closeOptions = useCallback(() => setOptionsServer(undefined), []);

    const onAddServer = useCallback(async () => {
        await dismissBottomSheet();
        addNewServer(theme);
    }, [theme]);

    const onJoinAnotherTeam = useCallback(async () => {
        await dismissBottomSheet();
        openJoinTeamModal();
    }, []);

    const onLeaveTeam = useCallback(async () => {
        await dismissBottomSheet();
        confirmLeaveTeam(intl, serverUrl, currentTeamId, currentTeamDisplayName);
    }, [intl, serverUrl, currentTeamId, currentTeamDisplayName]);

    if (optionsServer) {
        return (
            <BottomSheetScrollView
                showsVerticalScrollIndicator={false}
                testID='team_menu.server_options'
            >
                <ServerOptions
                    isActive={optionsServer.url === serverUrl}
                    onBack={closeOptions}
                    server={optionsServer}
                />
            </BottomSheetScrollView>
        );
    }

    return (
        <BottomSheetScrollView
            showsVerticalScrollIndicator={false}
            testID='team_menu.scroll_view'
        >
            {servers.length > 0 && (
                <>
                    <Text style={styles.title}>
                        {intl.formatMessage({id: 'team_menu.servers', defaultMessage: 'Servers'})}
                    </Text>
                    <View style={styles.grid}>
                        {servers.map((server) => (
                            <ServerCard
                                key={server.url}
                                isActive={server.url === serverUrl}
                                onOptions={setOptionsServer}
                                server={server}
                            />
                        ))}
                        <AddCard
                            icon='plus'
                            onPress={onAddServer}
                            testID='team_menu.add_server'
                            title={intl.formatMessage({id: 'servers.create_button', defaultMessage: 'Add a server'})}
                        />
                    </View>
                </>
            )}
            {(Boolean(currentTeamId) || canJoinOtherTeams) && (
                <>
                    <Text style={styles.title}>
                        {intl.formatMessage({id: 'team_menu.teams', defaultMessage: 'Teams'})}
                    </Text>
                    <View style={styles.grid}>
                        {Boolean(currentTeamId) && <TeamSwitcher/>}
                        {canJoinOtherTeams && (
                            <AddCard
                                icon='account-multiple-plus-outline'
                                onPress={onJoinAnotherTeam}
                                testID='team_menu.join_another_team'
                                title={intl.formatMessage({id: 'mobile.add_team.join_team', defaultMessage: 'Join Another Team'})}
                            />
                        )}
                    </View>
                </>
            )}
            {hasMoreThanOneTeam && (
                <SlideUpPanelItem
                    destructive={true}
                    leftIcon='exit-to-app'
                    onPress={onLeaveTeam}
                    testID='team_menu.leave_team'
                    text={intl.formatMessage({id: 'mobile.team_menu.leave_team', defaultMessage: 'Leave team'})}
                />
            )}
        </BottomSheetScrollView>
    );
};

export default TeamMenu;
