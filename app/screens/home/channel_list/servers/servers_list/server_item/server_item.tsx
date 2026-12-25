// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {useIntl} from 'react-intl';
import {Animated, DeviceEventEmitter, Platform, processColor, type StyleProp, Text, View, type ViewStyle} from 'react-native';
import {RectButton} from 'react-native-gesture-handler';
import Swipeable from 'react-native-gesture-handler/Swipeable';

import {storeMultiServerTutorial} from '@actions/app/global';
import {switchToServerAndLogin} from '@actions/app/server';
import CompassIcon from '@components/compass_icon';
import Loading from '@components/loading';
import ServerIcon from '@components/server_icon';
import TutorialHighlight from '@components/tutorial_highlight';
import TutorialSwipeLeft from '@components/tutorial_highlight/swipe_left';
import {Events} from '@constants';
import {PUSH_PROXY_STATUS_NOT_AVAILABLE, PUSH_PROXY_STATUS_VERIFIED} from '@constants/push_proxy';
import {useTheme} from '@context/theme';
import {useIsTablet} from '@hooks/device';
import useDidMount from '@hooks/did_mount';
import {editServer} from '@utils/server';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';
import {removeProtocol, stripTrailingSlashes} from '@utils/url';

import Options from './options';
import {useServerActions} from './use_server_actions';
import {useServerUnreads} from './use_server_unreads';
import WebSocket from './websocket';

import type ServersModel from '@typings/database/models/app/servers';

type Props = {
    highlight: boolean;
    isActive: boolean;
    server: ServersModel;
    tutorialWatched: boolean;
    pushProxyStatus: string;
}

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    badge: {
        left: 12,
        top: -16,
    },
    button: {
        borderRadius: 8,
        flex: 1,
        height: 72,
        justifyContent: 'center',
    },
    container: {
        alignItems: 'center',
        backgroundColor: theme.centerChannelBg,
        flexDirection: 'row',
        height: 72,
    },
    details: {
        marginLeft: 12,
        flex: 1,
    },
    logout: {
        backgroundColor: theme.centerChannelBg,
        borderRadius: 8,
        height: 18,
        left: 28,
        position: 'absolute',
        top: 10,
        width: 18,
    },
    name: {
        color: theme.centerChannelColor,
        ...typography('Body', 200, 'SemiBold'),
        flex: 1,
    },
    offline: {
        opacity: 0.5,
    },
    row: {flexDirection: 'row', alignItems: 'center'},
    serverIcon: {
        alignItems: 'center',
        backgroundColor: changeOpacity(theme.centerChannelColor, 0.08),
        borderRadius: 8,
        height: 40,
        justifyContent: 'center',
        width: 40,
    },
    unread: {
        top: -12,
        left: 20,
    },
    url: {
        color: changeOpacity(theme.centerChannelColor, 0.72),
        ...typography('Body', 75, 'Regular'),
        marginRight: 7,
    },
    switching: {
        height: 40,
        width: 40,
        justifyContent: 'center',
    },
    tutorial: {
        top: -30,
    },
    tutorialTablet: {
        top: -80,
    },
    nameView: {
        flexDirection: 'row',
        marginRight: 7,
    },
    pushAlert: {
        marginLeft: 7,
        alignSelf: 'center',
    },
    pushAlertText: {
        color: theme.errorTextColor,
        ...typography('Body', 75, 'Regular'),
        marginBottom: 12,
    },
}));

const ServerItem = ({
    highlight,
    isActive,
    server,
    tutorialWatched,
    pushProxyStatus,
}: Props) => {
    const intl = useIntl();
    const theme = useTheme();
    const isTablet = useIsTablet();
    const badge = useServerUnreads(server, isActive);
    const {onLogout, onOpen, onRemove, setSwitching, switching} = useServerActions(server, isActive);
    const styles = getStyleSheet(theme);
    const swipeable = useRef<Swipeable>(null);
    const viewRef = useRef<View>(null);
    const tutorialTimerRef = useRef<NodeJS.Timeout | null>(null);
    const [showTutorial, setShowTutorial] = useState(false);

    let displayName = server.displayName;

    if (server.url === server.displayName) {
        displayName = intl.formatMessage({id: 'servers.default', defaultMessage: 'Default Server'});
    }

    const onLayout = useCallback(() => {
        if (highlight && !tutorialWatched) {
            tutorialTimerRef.current = setTimeout(() => {
                swipeable.current?.close();
                setShowTutorial(true);
            }, 500);
        }
    }, [highlight, tutorialWatched]);

    useDidMount(() => {
        return () => {
            if (tutorialTimerRef.current) {
                clearTimeout(tutorialTimerRef.current);
            }
        };
    });

    const serverStyle = useMemo(() => {
        const style: StyleProp<ViewStyle> = [styles.row];
        if (!server.lastActiveAt) {
            style.push(styles.offline);
        }

        return style;
    }, [server.lastActiveAt, styles.offline, styles.row]);

    const handleLogin = useCallback(async () => {
        swipeable.current?.close();
        setSwitching(true);
        await switchToServerAndLogin(server.url, intl, () => setSwitching(false));
    }, [server.url, intl, setSwitching]);

    const handleDismissTutorial = useCallback(() => {
        swipeable.current?.close();
        setShowTutorial(false);
        storeMultiServerTutorial();
    }, []);

    const handleEdit = useCallback(() => {
        DeviceEventEmitter.emit(Events.SWIPEABLE, '');
        editServer(theme, server.id);
    }, [server.id, theme]);

    const handleShowTutorial = useCallback(() => {
        swipeable.current?.openRight();
    }, []);

    const onSwipeableWillOpen = useCallback(() => {
        DeviceEventEmitter.emit(Events.SWIPEABLE, server.url);
    }, [server]);

    const renderActions = useCallback((progress: Animated.AnimatedInterpolation<number>) => {
        return (
            <Options
                onEdit={handleEdit}
                onLogin={handleLogin}
                onLogout={onLogout}
                onRemove={onRemove}
                progress={progress}
                server={server}
            />
        );
    }, [handleEdit, handleLogin, onLogout, onRemove, server]);

    useEffect(() => {
        const listener = DeviceEventEmitter.addListener(Events.SWIPEABLE, (url: string) => {
            if (server.url !== url) {
                swipeable.current?.close();
            }
        });

        return () => listener.remove();
    }, [server]);

    const serverItem = `server_list.server_item.${server.displayName.replace(/ /g, '_').toLocaleLowerCase()}`;
    const serverItemTestId = isActive ? `${serverItem}.active` : `${serverItem}.inactive`;

    let pushAlertText;
    if (server.lastActiveAt) {
        if (pushProxyStatus === PUSH_PROXY_STATUS_NOT_AVAILABLE) {
            pushAlertText = intl.formatMessage({
                id: 'server_list.push_proxy_error',
                defaultMessage: 'Notifications cannot be received from this server because of its configuration. Contact your system admin.',
            });
        } else {
            pushAlertText = intl.formatMessage({
                id: 'server_list.push_proxy_unknown',
                defaultMessage: 'Notifications could not be received from this server because of its configuration. Log out and Log in again to retry.',
            });
        }
    }

    return (
        <>
            <Swipeable
                renderRightActions={renderActions}
                friction={2}
                onSwipeableWillOpen={onSwipeableWillOpen}
                ref={swipeable}
                rightThreshold={40}
            >
                <View
                    style={styles.container}
                    ref={viewRef}
                    testID={serverItemTestId}
                    onLayout={onLayout}
                >
                    <RectButton
                        onPress={onOpen}
                        style={styles.button}
                        rippleColor={processColor(changeOpacity(theme.centerChannelColor, 0.16))}
                    >
                        <View style={serverStyle}>
                            {!switching &&
                            <ServerIcon
                                badgeBackgroundColor={theme.buttonBg}
                                badgeBorderColor={theme.centerChannelBg}
                                badgeColor={theme.buttonColor}
                                badgeStyle={styles.badge}
                                iconColor={changeOpacity(theme.centerChannelColor, 0.56)}
                                hasUnreads={badge.isUnread}
                                mentionCount={badge.mentions}
                                size={24}
                                unreadStyle={styles.unread}
                                style={styles.serverIcon}
                                testID={`${serverItem}}.server_icon`}
                            />
                            }
                            {switching &&
                            <Loading
                                containerStyle={styles.switching}
                                color={theme.buttonBg}
                                size={Platform.select({ios: 'small', default: 'large'})}
                            />
                            }
                            <View style={styles.details}>
                                <View style={styles.nameView}>
                                    <Text
                                        numberOfLines={1}
                                        ellipsizeMode='tail'
                                        style={styles.name}
                                    >
                                        {displayName}
                                    </Text>
                                    {server.lastActiveAt > 0 && server.persistenceFlag !== 'wiped' && pushProxyStatus !== PUSH_PROXY_STATUS_VERIFIED && (
                                        <CompassIcon
                                            name='alert-outline'
                                            color={theme.errorTextColor}
                                            size={14}
                                            style={styles.pushAlert}
                                        />
                                    )}
                                </View>
                                <Text
                                    numberOfLines={1}
                                    ellipsizeMode='tail'
                                    style={styles.url}
                                >
                                    {removeProtocol(stripTrailingSlashes(server.url))}
                                </Text>
                            </View>
                            {isActive && (
                                <CompassIcon
                                    name='check'
                                    color={theme.buttonBg}
                                    size={24}
                                />
                            )}
                        </View>
                        {!server.lastActiveAt && !switching &&
                        <View style={styles.logout}>
                            <CompassIcon
                                name='alert-circle-outline'
                                size={18}
                                color={changeOpacity(theme.centerChannelColor, 0.64)}
                            />
                        </View>
                        }
                    </RectButton>
                </View>
            </Swipeable>
            {Boolean(pushAlertText && server.persistenceFlag !== 'wiped' && pushProxyStatus !== PUSH_PROXY_STATUS_VERIFIED) && (
                <Text style={styles.pushAlertText}>
                    {pushAlertText}
                </Text>
            )}

            {server.lastActiveAt > 0 &&
            <WebSocket
                serverUrl={server.url}
            />
            }
            {showTutorial &&
            <TutorialHighlight
                itemRef={viewRef}
                onDismiss={handleDismissTutorial}
                onShow={handleShowTutorial}
                itemBorderRadius={8}
            >
                <TutorialSwipeLeft
                    message={intl.formatMessage({id: 'server.tutorial.swipe', defaultMessage: 'Swipe left on a server to see more actions'})}
                    style={isTablet ? styles.tutorialTablet : styles.tutorial}
                />
            </TutorialHighlight>
            }
        </>
    );
};

export default ServerItem;
