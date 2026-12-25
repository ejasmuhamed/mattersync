// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {withObservables} from '@nozbe/watermelondb/react';
import React, {useCallback} from 'react';
import {useIntl} from 'react-intl';
import {Pressable, Text, View} from 'react-native';
import {of as of$} from 'rxjs';

import CompassIcon from '@components/compass_icon';
import SlideUpPanelItem from '@components/slide_up_panel_item';
import {PUSH_PROXY_STATUS_NOT_AVAILABLE, PUSH_PROXY_STATUS_UNKNOWN, PUSH_PROXY_STATUS_VERIFIED} from '@constants/push_proxy';
import {useTheme} from '@context/theme';
import DatabaseManager from '@database/manager';
import {observePushVerificationStatus} from '@queries/servers/system';
import {useServerActions} from '@screens/home/channel_list/servers/servers_list/server_item/use_server_actions';
import {dismissBottomSheet} from '@screens/navigation';
import {editServer} from '@utils/server';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

import type ServersModel from '@typings/database/models/app/servers';

type Props = {
    isActive: boolean;
    onBack: () => void;
    pushProxyStatus: string;
    server: ServersModel;
}

const BACK_HIT_SLOP = {top: 8, bottom: 8, left: 12, right: 12};

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    header: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: 12,
        minHeight: 44,
    },
    title: {
        color: theme.centerChannelColor,
        flex: 1,
        ...typography('Heading', 300, 'SemiBold'),
    },
    pushAlert: {
        color: theme.errorTextColor,
        marginVertical: 8,
        ...typography('Body', 75),
    },
}));

/** What can be done with one server, in place of the cards. */
const ServerOptions = ({isActive, onBack, pushProxyStatus, server}: Props) => {
    const intl = useIntl();
    const theme = useTheme();
    const styles = getStyleSheet(theme);
    const {onLogout, onOpen, onRemove} = useServerActions(server, isActive);

    const isLoggedIn = server.lastActiveAt > 0;
    const serverItem = `server_list.server_item.${server.displayName.replace(/ /g, '_').toLocaleLowerCase()}`;

    const onEdit = useCallback(async () => {
        await dismissBottomSheet();
        editServer(theme, server.id);
    }, [server.id, theme]);

    let pushAlertText;
    if (isLoggedIn && server.persistenceFlag !== 'wiped' && pushProxyStatus !== PUSH_PROXY_STATUS_VERIFIED) {
        pushAlertText = pushProxyStatus === PUSH_PROXY_STATUS_NOT_AVAILABLE ? intl.formatMessage({
            id: 'server_list.push_proxy_error',
            defaultMessage: 'Notifications cannot be received from this server because of its configuration. Contact your system admin.',
        }) : intl.formatMessage({
            id: 'server_list.push_proxy_unknown',
            defaultMessage: 'Notifications could not be received from this server because of its configuration. Log out and Log in again to retry.',
        });
    }

    return (
        <>
            <View style={styles.header}>
                <Pressable
                    accessibilityLabel={intl.formatMessage({id: 'team_menu.back', defaultMessage: 'Back'})}
                    accessibilityRole='button'
                    hitSlop={BACK_HIT_SLOP}
                    onPress={onBack}
                    testID='team_menu.server_options.back'
                >
                    <CompassIcon
                        color={changeOpacity(theme.centerChannelColor, 0.72)}
                        name='arrow-left'
                        size={24}
                    />
                </Pressable>
                <Text
                    numberOfLines={1}
                    style={styles.title}
                >
                    {server.displayName}
                </Text>
            </View>
            {Boolean(pushAlertText) && <Text style={styles.pushAlert}>{pushAlertText}</Text>}
            <SlideUpPanelItem
                leftIcon='pencil-outline'
                onPress={onEdit}
                testID={`${serverItem}.edit.option`}
                text={intl.formatMessage({id: 'servers.edit', defaultMessage: 'Edit'})}
            />
            <SlideUpPanelItem
                leftIcon={isLoggedIn ? 'logout-variant' : 'exit-to-app'}
                onPress={isLoggedIn ? onLogout : onOpen}
                testID={`${serverItem}.${isLoggedIn ? 'logout' : 'login'}.option`}
                text={isLoggedIn ? intl.formatMessage({id: 'servers.logout', defaultMessage: 'Log out'}) : intl.formatMessage({id: 'servers.login', defaultMessage: 'Log in'})}
            />
            <SlideUpPanelItem
                destructive={true}
                leftIcon='trash-can-outline'
                onPress={onRemove}
                testID={`${serverItem}.remove.option`}
                text={intl.formatMessage({id: 'servers.remove', defaultMessage: 'Remove'})}
            />
        </>
    );
};

const enhance = withObservables(['server'], ({server}: {server: ServersModel}) => {
    const serverDatabase = DatabaseManager.serverDatabases[server.url]?.database;

    return {
        server: server.observe(),
        pushProxyStatus: serverDatabase ? observePushVerificationStatus(serverDatabase) : of$(PUSH_PROXY_STATUS_UNKNOWN),
    };
});

export default enhance(ServerOptions);
