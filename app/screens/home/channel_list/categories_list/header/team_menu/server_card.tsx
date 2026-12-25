// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {withObservables} from '@nozbe/watermelondb/react';
import React, {useCallback} from 'react';
import {useIntl} from 'react-intl';
import {Pressable, View} from 'react-native';
import {of as of$} from 'rxjs';

import Badge from '@components/badge';
import CompassIcon from '@components/compass_icon';
import Loading from '@components/loading';
import {PUSH_PROXY_STATUS_UNKNOWN, PUSH_PROXY_STATUS_VERIFIED} from '@constants/push_proxy';
import {useTheme} from '@context/theme';
import DatabaseManager from '@database/manager';
import WebsocketManager from '@managers/websocket_manager';
import {observePushVerificationStatus} from '@queries/servers/system';
import {useServerActions} from '@screens/home/channel_list/servers/servers_list/server_item/use_server_actions';
import {useServerUnreads} from '@screens/home/channel_list/servers/servers_list/server_item/use_server_unreads';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {removeProtocol, stripTrailingSlashes} from '@utils/url';

import MenuCard, {CARD_ICON_SIZE} from './menu_card';

import type ServersModel from '@typings/database/models/app/servers';

type Props = {
    isActive: boolean;
    onOptions: (server: ServersModel) => void;
    pushProxyStatus: string;
    server: ServersModel;
    websocketState: WebsocketConnectedState;
}

const OPTIONS_HIT_SLOP = {top: 8, bottom: 8, left: 8, right: 8};

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    icon: {
        alignItems: 'center',
        backgroundColor: changeOpacity(theme.centerChannelColor, 0.08),
        borderRadius: 10,
        height: CARD_ICON_SIZE,
        justifyContent: 'center',
        width: CARD_ICON_SIZE,
    },
    badge: {
        alignSelf: 'center',
        left: 0,
        position: 'relative',
        top: 0,
    },
    options: {
        alignItems: 'center',
        height: 28,
        justifyContent: 'center',
        width: 28,
    },
    pressed: {
        opacity: 0.5,
    },
}));

const ServerCard = ({isActive, onOptions, pushProxyStatus, server, websocketState}: Props) => {
    const intl = useIntl();
    const theme = useTheme();
    const styles = getStyleSheet(theme);
    const {isUnread, mentions} = useServerUnreads(server, isActive);
    const {onOpen, switching} = useServerActions(server, isActive);

    const isLoggedIn = server.lastActiveAt > 0;
    const isUnreachable = isLoggedIn && websocketState === 'not_connected';
    const hasPushAlert = isLoggedIn && server.persistenceFlag !== 'wiped' && pushProxyStatus !== PUSH_PROXY_STATUS_VERIFIED;
    const displayName = server.url === server.displayName ? intl.formatMessage({id: 'servers.default', defaultMessage: 'Default Server'}) : server.displayName;

    const handleOptions = useCallback(() => onOptions(server), [onOptions, server]);

    const optionsStyle = useCallback(({pressed}: {pressed: boolean}) => [styles.options, pressed && styles.pressed], [styles]);

    const serverItem = `server_list.server_item.${server.displayName.replace(/ /g, '_').toLocaleLowerCase()}`;

    const icon = (
        <View style={styles.icon}>
            {switching ? (
                <Loading
                    color={theme.buttonBg}
                    size='small'
                />
            ) : (
                <CompassIcon
                    color={isActive ? theme.buttonBg : changeOpacity(theme.centerChannelColor, 0.64)}
                    name='server-variant'
                    size={24}
                />
            )}
        </View>
    );

    const corner = (
        <>
            {hasPushAlert && (
                <CompassIcon
                    color={theme.errorTextColor}
                    name='alert-outline'
                    size={16}
                    testID={`${serverItem}.push_alert`}
                />
            )}
            <Badge
                backgroundColor={theme.buttonBg}
                color={theme.buttonColor}
                style={styles.badge}
                testID={`${serverItem}.badge`}
                value={mentions || -1}
                visible={!isActive && (isUnread || mentions > 0)}
            />
            <Pressable
                accessibilityLabel={intl.formatMessage({id: 'team_menu.server_options', defaultMessage: 'Options for {serverName}'}, {serverName: displayName})}
                accessibilityRole='button'
                hitSlop={OPTIONS_HIT_SLOP}
                onPress={handleOptions}
                style={optionsStyle}
                testID={`${serverItem}.options`}
            >
                <CompassIcon
                    color={changeOpacity(theme.centerChannelColor, 0.64)}
                    name='dots-horizontal'
                    size={20}
                />
            </Pressable>
        </>
    );

    return (
        <MenuCard
            corner={corner}
            dimmed={!isLoggedIn}
            disabled={switching}
            icon={icon}
            onPress={onOpen}
            selected={isActive}
            subtitle={isUnreachable ? intl.formatMessage({id: 'server.websocket.unreachable', defaultMessage: 'Server is unreachable.'}) : removeProtocol(stripTrailingSlashes(server.url))}
            subtitleIsError={isUnreachable}
            testID={`${serverItem}.${isActive ? 'active' : 'inactive'}`}
            title={displayName}
        />
    );
};

const enhance = withObservables(['server'], ({server}: {server: ServersModel}) => {
    const serverDatabase = DatabaseManager.serverDatabases[server.url]?.database;

    return {
        server: server.observe(),
        pushProxyStatus: serverDatabase ? observePushVerificationStatus(serverDatabase) : of$(PUSH_PROXY_STATUS_UNKNOWN),
        websocketState: WebsocketManager.observeWebsocketState(server.url),
    };
});

export default enhance(ServerCard);
