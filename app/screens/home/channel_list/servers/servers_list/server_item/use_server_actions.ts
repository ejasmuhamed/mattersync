// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {useCallback, useState} from 'react';
import {useIntl} from 'react-intl';
import {DeviceEventEmitter} from 'react-native';

import {switchToServer, switchToServerAndLogin} from '@actions/app/server';
import {logout} from '@actions/remote/session';
import {Events} from '@constants';
import {useTheme} from '@context/theme';
import {dismissBottomSheet, updateParams} from '@screens/navigation';
import {alertServerLogout, alertServerRemove, loginToServer} from '@utils/server';

import type {ConfigAndLicenseRequest} from '@actions/remote/systems';
import type ServersModel from '@typings/database/models/app/servers';

/** Opening, logging out of and removing a server listed in a bottom sheet. */
export const useServerActions = (server: ServersModel, isActive: boolean) => {
    const intl = useIntl();
    const theme = useTheme();
    const [switching, setSwitching] = useState(false);

    const logoutServer = useCallback(async () => {
        updateParams({extra: undefined});
        if (isActive) {
            await dismissBottomSheet();
        } else {
            DeviceEventEmitter.emit(Events.SWIPEABLE, '');
        }

        await logout(server.url, intl);
    }, [intl, isActive, server.url]);

    const removeServer = useCallback(async () => {
        const skipServerLogout = server.lastActiveAt === 0;
        await dismissBottomSheet();
        updateParams({extra: undefined});
        await logout(server.url, intl, {skipServerLogout, removeServer: true});
    }, [intl, server.lastActiveAt, server.url]);

    const onLogout = useCallback(() => {
        alertServerLogout(server.displayName, logoutServer, intl);
    }, [server.displayName, logoutServer, intl]);

    const onRemove = useCallback(() => {
        alertServerRemove(server.displayName, removeServer, intl);
    }, [server.displayName, removeServer, intl]);

    const onOpen = useCallback(async () => {
        if (isActive) {
            dismissBottomSheet();
            return;
        }

        setSwitching(true);
        if (server.lastActiveAt) {
            await dismissBottomSheet();
            await switchToServer(server.url);
            return;
        }
        await switchToServerAndLogin(server.url, intl, async (data?: ConfigAndLicenseRequest) => {
            setSwitching(false);
            await dismissBottomSheet();
            if (data?.config && data.license) {
                loginToServer(theme, server.url, server.displayName, data.config, data.license);
            }
        });
    }, [intl, isActive, server.displayName, server.lastActiveAt, server.url, theme]);

    return {onLogout, onOpen, onRemove, setSwitching, switching};
};
