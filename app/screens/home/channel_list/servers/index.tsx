// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback, useImperativeHandle} from 'react';
import {StyleSheet, type StyleProp, type ViewStyle} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import ServerIcon from '@components/server_icon';
import {useTheme} from '@context/theme';
import {useWindowDimensions} from '@hooks/device';
import {BUTTON_HEIGHT, TITLE_HEIGHT} from '@screens/bottom_sheet';
import {bottomSheet} from '@screens/navigation';
import {bottomSheetSnapPoint} from '@utils/helpers';

import ServerList, {AddServerButton} from './servers_list';
import {useServers} from './use_servers';

import type ServersModel from '@typings/database/models/app/servers';

export type ServersRef = {
    openServers: () => void;
}

export const SERVER_ITEM_HEIGHT = 72;
export const PUSH_ALERT_TEXT_HEIGHT = 42;

const styles = StyleSheet.create({
    icon: {
        alignItems: 'center',
        justifyContent: 'center',
        position: 'absolute',
        zIndex: 10,
        top: 10,
        left: 16,
        width: 40,
        height: 40,
    },
});

type Props = {
    badgeBorderColor?: string;
    iconColor?: string;
    iconStyle?: StyleProp<ViewStyle>;
    testID?: string;
}

const Servers = React.forwardRef<ServersRef, Props>(({
    badgeBorderColor,
    iconColor,
    iconStyle = styles.icon,
    testID = 'channel_list.servers.server_icon',
}, ref) => {
    const {servers, total} = useServers();
    const dimensions = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const theme = useTheme();

    const onPress = useCallback(() => {
        if (servers.length) {
            const renderContent = () => {
                return (
                    <ServerList servers={servers}/>
                );
            };
            const maxScreenHeight = Math.ceil(0.6 * dimensions.height);
            const maxSnapPoint = Math.min(
                maxScreenHeight,
                bottomSheetSnapPoint(servers.length, SERVER_ITEM_HEIGHT) + TITLE_HEIGHT + BUTTON_HEIGHT + insets.bottom +
                    (servers.filter((s: ServersModel) => s.lastActiveAt).length * PUSH_ALERT_TEXT_HEIGHT),
            );

            const snapPoints: Array<string | number> = [
                1,
                maxSnapPoint,
            ];
            if (maxSnapPoint === maxScreenHeight) {
                snapPoints.push('80%');
            }

            bottomSheet(renderContent, snapPoints, AddServerButton);
        }
    }, [dimensions.height, insets.bottom, servers]);

    useImperativeHandle(ref, () => ({
        openServers: onPress,
    }), [onPress]);

    return (
        <ServerIcon
            hasUnreads={total.unread}
            mentionCount={total.mentions}
            onPress={onPress}
            style={iconStyle}
            testID={testID}
            iconColor={iconColor}
            badgeBorderColor={badgeBorderColor ?? theme.sidebarBg}
            badgeBackgroundColor={theme.mentionBg}
            badgeColor={theme.mentionColor}
        />
    );
});

Servers.displayName = 'Servers';

export default Servers;
