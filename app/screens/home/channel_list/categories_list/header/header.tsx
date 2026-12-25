// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {useManagedConfig} from '@mattermost/react-native-emm';
import React, {useCallback} from 'react';
import {useIntl} from 'react-intl';
import {type Insets, Pressable, type PressableStateCallbackType, type StyleProp, Text, View, type ViewStyle} from 'react-native';

import {logout} from '@actions/remote/session';
import Badge from '@components/badge';
import CompassIcon from '@components/compass_icon';
import {ITEM_HEIGHT} from '@components/slide_up_panel_item';
import TouchableWithFeedback from '@components/touchable_with_feedback';
import {PUSH_PROXY_STATUS_NOT_AVAILABLE, PUSH_PROXY_STATUS_VERIFIED} from '@constants/push_proxy';
import {SNACK_BAR_TYPE} from '@constants/snack_bar';
import {HOME_PADDING} from '@constants/view';
import {useServerDisplayName, useServerUrl} from '@context/server';
import {useTheme} from '@context/theme';
import {useWindowDimensions} from '@hooks/device';
import {usePreventDoubleTap} from '@hooks/utils';
import {useServers} from '@screens/home/channel_list/servers/use_servers';
import {bottomSheet, navigateToSavedMessages} from '@screens/navigation';
import {bottomSheetSnapPoint} from '@utils/helpers';
import {alertPushProxyError, alertPushProxyUnknown} from '@utils/push_proxy';
import {alertServerLogout} from '@utils/server';
import {showSnackBar} from '@utils/snack_bar';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

import LoadingUnreads from './loading_unreads';
import PlusMenu from './plus_menu';
import {SEPARATOR_HEIGHT} from './plus_menu/separator';
import TeamMenu, {SECTION_TITLE_HEIGHT} from './team_menu';
import {CARD_ROW_HEIGHT, CARDS_PER_ROW} from './team_menu/menu_card';

const PLUS_BUTTON_SIZE = 28;
const CHEVRON_SIZE = 24;

// A longer list scrolls inside the sheet, which can then also be pulled taller
const MAX_SHEET_HEIGHT_RATIO = 0.7;

type Props = {
    canCreateChannels: boolean;
    canJoinChannels: boolean;
    canInvitePeople: boolean;
    canJoinOtherTeams: boolean;
    currentTeamId: string;
    displayName?: string;
    ephemeralModeEnabled: boolean;
    ephemeralModePurgeHours: number;
    ephemeralModeCleanupDays: number;
    isZeroPersistenceMode: boolean;
    pushProxyStatus: string;
    teamCount: number;
}

const getStyles = makeStyleSheetFromTheme((theme: Theme) => ({
    headingStyles: {
        color: theme.sidebarText,
        ...typography('Heading', 700),
    },
    subHeadingStyles: {
        color: changeOpacity(theme.sidebarText, 0.64),
        ...typography('Heading', 50),
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    teamPressable: {
        flexDirection: 'row',
        alignItems: 'center',
        flexShrink: 1,
    },
    teamPressed: {
        opacity: 0.72,
    },
    chevronIcon: {
        color: changeOpacity(theme.sidebarText, 0.64),
        marginLeft: 4,
    },
    menuBadge: {
        alignSelf: 'center',
        left: 0,
        marginLeft: 4,
        position: 'relative',
        top: 0,
    },
    plusButton: {
        backgroundColor: changeOpacity(theme.sidebarText, 0.08),
        height: PLUS_BUTTON_SIZE,
        width: PLUS_BUTTON_SIZE,
        borderRadius: PLUS_BUTTON_SIZE / 2,
        justifyContent: 'center',
        alignItems: 'center',
    },
    savedButton: {
        height: PLUS_BUTTON_SIZE,
        width: PLUS_BUTTON_SIZE,
        justifyContent: 'center',
        alignItems: 'center',
    },
    savedIcon: {
        color: changeOpacity(theme.sidebarText, 0.8),
        fontSize: 24,
    },
    savedPressed: {
        opacity: 0.72,
    },
    plusIcon: {
        color: changeOpacity(theme.sidebarText, 0.8),
        fontSize: 18,
    },
    headerActions: {
        flexDirection: 'row',
        flexShrink: 0,
        gap: 8,
    },
    ephemeralModeButton: {
        backgroundColor: changeOpacity(theme.sidebarTextActiveBorder, 0.16),
        height: PLUS_BUTTON_SIZE,
        width: PLUS_BUTTON_SIZE,
        borderRadius: PLUS_BUTTON_SIZE / 2,
        justifyContent: 'center',
        alignItems: 'center',
    },
    ephemeralModePressed: {
        opacity: 0.72,
    },
    ephemeralModeIcon: {
        color: theme.sidebarTextActiveBorder,
        fontSize: 16,
    },
    pushAlert: {
        marginLeft: 5,
    },
    subHeadingView: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingRight: 60,
    },
    noTeamHeadingStyles: {
        color: changeOpacity(theme.sidebarText, 0.64),
        ...typography('Body', 100, 'SemiBold'),
    },
    noTeamHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 40,
    },
    outsideBox: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    firstBox: {
        width: '85%', // ratio derived from the design
        flexShrink: 1,
    },
}));

const hitSlop: Insets = {top: 10, bottom: 30, left: 4, right: 20};
const savedHitSlop: Insets = {top: 10, bottom: 10, left: 10, right: 4};
const teamHitSlop: Insets = {top: 8, bottom: 8, left: 8, right: 8};

// No room above, so it doesn't take taps meant for the push alert next to the server name
const teamBelowServerHitSlop: Insets = {...teamHitSlop, top: 0};

const ChannelListHeader = ({
    canCreateChannels,
    canJoinChannels,
    canInvitePeople,
    canJoinOtherTeams,
    currentTeamId,
    displayName,
    ephemeralModeEnabled,
    ephemeralModePurgeHours,
    ephemeralModeCleanupDays,
    isZeroPersistenceMode,
    pushProxyStatus,
    teamCount,
}: Props) => {
    const theme = useTheme();
    const intl = useIntl();
    const serverDisplayName = useServerDisplayName();
    const managedConfig = useManagedConfig<ManagedConfig>();
    const {height: windowHeight} = useWindowDimensions();
    const {servers, total} = useServers();
    const styles = getStyles(theme);
    const serverUrl = useServerUrl();

    const hasMoreThanOneTeam = teamCount > 1;
    const canSwitchServers = managedConfig?.allowOtherServers !== 'false';
    const hasTeamMenuItems = canSwitchServers || canJoinOtherTeams || hasMoreThanOneTeam;
    const hasOtherServerUnreads = canSwitchServers && (total.unread || total.mentions > 0);

    const onPress = usePreventDoubleTap(useCallback(() => {
        const renderContent = () => {
            return (
                <PlusMenu
                    canCreateChannels={canCreateChannels}
                    canJoinChannels={canJoinChannels}
                    canInvitePeople={canInvitePeople}
                />
            );
        };

        let items = 1;
        let separators = 0;

        if (canCreateChannels) {
            items += 1;
        }

        if (canJoinChannels) {
            items += 1;
        }

        if (canInvitePeople) {
            items += 1;
            separators += 1;
        }

        bottomSheet(renderContent, [1, bottomSheetSnapPoint(items, ITEM_HEIGHT) + (separators * SEPARATOR_HEIGHT)]);
    }, [canCreateChannels, canInvitePeople, canJoinChannels]));

    const onTeamPress = usePreventDoubleTap(useCallback(() => {
        const listedServers = canSwitchServers ? servers : [];

        const renderContent = () => (
            <TeamMenu
                canJoinOtherTeams={canJoinOtherTeams}
                hasMoreThanOneTeam={hasMoreThanOneTeam}
                currentTeamId={currentTeamId}
                currentTeamDisplayName={displayName ?? ''}
                servers={listedServers}
            />
        );

        const cardsHeight = (cards: number) => SECTION_TITLE_HEIGHT + (Math.ceil(cards / CARDS_PER_ROW) * CARD_ROW_HEIGHT);
        const teamCards = (currentTeamId ? teamCount : 0) + (canJoinOtherTeams ? 1 : 0);

        let height = bottomSheetSnapPoint(hasMoreThanOneTeam ? 1 : 0, ITEM_HEIGHT);
        if (listedServers.length) {
            height += cardsHeight(listedServers.length + 1);
        }
        if (teamCards) {
            height += cardsHeight(teamCards);
        }

        const maxHeight = Math.ceil(MAX_SHEET_HEIGHT_RATIO * windowHeight);
        const snapPoints: Array<string | number> = [1, Math.min(height, maxHeight)];
        if (height > maxHeight) {
            snapPoints.push('90%');
        }

        bottomSheet(renderContent, snapPoints);
    }, [canJoinOtherTeams, canSwitchServers, currentTeamId, displayName, hasMoreThanOneTeam, servers, teamCount, windowHeight]));

    const onPushAlertPress = useCallback(() => {
        if (pushProxyStatus === PUSH_PROXY_STATUS_NOT_AVAILABLE) {
            alertPushProxyError(intl);
        } else {
            alertPushProxyUnknown(intl);
        }
    }, [pushProxyStatus, intl]);

    const onLogoutPress = useCallback(() => {
        alertServerLogout(serverDisplayName, () => logout(serverUrl, intl), intl);
    }, [intl, serverDisplayName, serverUrl]);

    const teamPressableStyle = useCallback(({pressed}: PressableStateCallbackType): StyleProp<ViewStyle> => {
        return [styles.teamPressable, pressed && hasTeamMenuItems && styles.teamPressed];
    }, [hasTeamMenuItems, styles.teamPressable, styles.teamPressed]);

    const ephemeralModePressableStyle = useCallback(({pressed}: PressableStateCallbackType): StyleProp<ViewStyle> => {
        return [styles.ephemeralModeButton, pressed && styles.ephemeralModePressed];
    }, [styles.ephemeralModeButton, styles.ephemeralModePressed]);

    const savedPressableStyle = useCallback(({pressed}: PressableStateCallbackType): StyleProp<ViewStyle> => {
        return [styles.savedButton, pressed && styles.savedPressed];
    }, [styles.savedButton, styles.savedPressed]);

    const onEphemeralModePress = useCallback(() => {
        if (isZeroPersistenceMode) {
            showSnackBar({barType: SNACK_BAR_TYPE.EPHEMERAL_MODE_ZERO_PERSISTENCE_ACTIVE});
            return;
        }
        showSnackBar({
            barType: SNACK_BAR_TYPE.EPHEMERAL_MODE_ENABLED,
            descriptionValues: {hours: ephemeralModePurgeHours, days: ephemeralModeCleanupDays},
        });
    }, [isZeroPersistenceMode, ephemeralModePurgeHours, ephemeralModeCleanupDays]);

    const menuIndicator = hasTeamMenuItems && (
        <>
            <CompassIcon
                name='chevron-down'
                size={CHEVRON_SIZE}
                style={styles.chevronIcon}
                testID='channel_list_header.team.chevron'
            />
            <Badge
                backgroundColor={theme.mentionBg}
                borderColor={theme.sidebarBg}
                color={theme.mentionColor}
                style={styles.menuBadge}
                testID='channel_list_header.team.badge'
                value={total.mentions || -1}
                visible={hasOtherServerUnreads}
            />
        </>
    );

    let header;
    if (displayName) {
        header = (
            <View style={styles.outsideBox}>
                <View style={styles.firstBox}>
                    <View style={styles.subHeadingView}>
                        <Text
                            numberOfLines={1}
                            ellipsizeMode='tail'
                            style={styles.subHeadingStyles}
                            testID='channel_list_header.server_display_name'
                        >
                            {serverDisplayName}
                        </Text>
                        {pushProxyStatus !== PUSH_PROXY_STATUS_VERIFIED && (
                            <TouchableWithFeedback
                                onPress={onPushAlertPress}
                                testID='channel_list_header.push_alert'
                                type='opacity'
                            >
                                <CompassIcon
                                    name='alert-outline'
                                    color={theme.errorTextColor}
                                    size={14}
                                    style={styles.pushAlert}
                                />
                            </TouchableWithFeedback>
                        )}
                        <LoadingUnreads/>
                    </View>
                    <View style={styles.headerRow}>
                        <Pressable
                            onPress={hasTeamMenuItems ? onTeamPress : undefined}
                            disabled={!hasTeamMenuItems}
                            hitSlop={teamBelowServerHitSlop}
                            style={teamPressableStyle}
                            testID='channel_list_header.team.button'
                        >
                            <Text
                                numberOfLines={2}
                                ellipsizeMode='tail'
                                style={styles.headingStyles}
                                testID='channel_list_header.team_display_name'
                            >
                                {displayName}
                            </Text>
                            {menuIndicator}
                        </Pressable>
                    </View>
                </View>
                <View style={styles.headerActions}>
                    {ephemeralModeEnabled && (
                        <Pressable
                            onPress={onEphemeralModePress}
                            style={ephemeralModePressableStyle}
                            testID='channel_list_header.ephemeral_mode'
                        >
                            <CompassIcon
                                style={styles.ephemeralModeIcon}
                                name='shield-lock-outline'
                            />
                        </Pressable>
                    )}
                    <Pressable
                        accessibilityLabel={intl.formatMessage({id: 'screen.saved_messages.title', defaultMessage: 'Saved Messages'})}
                        accessibilityRole='button'
                        hitSlop={savedHitSlop}
                        onPress={navigateToSavedMessages}
                        style={savedPressableStyle}
                        testID='channel_list_header.saved_messages.button'
                    >
                        <CompassIcon
                            name='bookmark-outline'
                            style={styles.savedIcon}
                        />
                    </Pressable>
                    <TouchableWithFeedback
                        hitSlop={hitSlop}
                        onPress={onPress}
                        style={styles.plusButton}
                        testID='channel_list_header.plus.button'
                        type='opacity'
                    >
                        <CompassIcon
                            style={styles.plusIcon}
                            name={'plus'}
                        />
                    </TouchableWithFeedback>
                </View>
            </View>
        );
    } else {
        header = (
            <View style={styles.noTeamHeaderRow}>
                <Pressable
                    accessibilityRole='button'
                    disabled={!hasTeamMenuItems}
                    hitSlop={teamHitSlop}
                    onPress={onTeamPress}
                    style={teamPressableStyle}
                    testID='channel_list_header.team.button'
                >
                    <Text
                        numberOfLines={1}
                        ellipsizeMode='tail'
                        style={styles.noTeamHeadingStyles}
                        testID='channel_list_header.team_display_name'
                    >
                        {serverDisplayName}
                    </Text>
                    {menuIndicator}
                </Pressable>
                <TouchableWithFeedback
                    onPress={onLogoutPress}
                    testID='channel_list_header.logout.button'
                    type='opacity'
                >
                    <Text
                        style={styles.noTeamHeadingStyles}
                        testID='channel_list_header.logout.label'
                    >
                        {intl.formatMessage({id: 'account.logout', defaultMessage: 'Log out'})}
                    </Text>
                </TouchableWithFeedback>
            </View>
        );
    }

    return (
        <View style={HOME_PADDING}>
            {header}
        </View>
    );
};

export default ChannelListHeader;
