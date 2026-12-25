// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback, useState} from 'react';
import {defineMessage, useIntl} from 'react-intl';

import {savePreference} from '@actions/remote/preference';
import SettingBlock from '@components/settings/block';
import SettingContainer from '@components/settings/container';
import SettingItem from '@components/settings/item';
import SettingOption from '@components/settings/option';
import {Preferences, Screens} from '@constants';
import {useServerUrl} from '@context/server';
import {useTheme} from '@context/theme';
import useAndroidHardwareBackHandler from '@hooks/android_back_handler';
import useUserTimezoneProps from '@hooks/user_timezone';
import {usePreventDoubleTap} from '@hooks/utils';
import {navigateBack, navigateToSettingsScreen} from '@screens/navigation';
import {getThemeName} from '@screens/settings/display_theme/theme_name';

import type UserModel from '@typings/database/models/servers/user';

const CRT_FORMAT = [
    defineMessage({
        id: 'display_settings.crt.on',
        defaultMessage: 'On',
    }),
    defineMessage({
        id: 'display_settings.crt.off',
        defaultMessage: 'Off',
    }),
];

const TIME_FORMAT = [
    defineMessage({
        id: 'display_settings.clock.standard',
        defaultMessage: '12-hour',
    }),
    defineMessage({
        id: 'display_settings.clock.military',
        defaultMessage: '24-hour',
    }),
];

const TIMEZONE_FORMAT = [
    defineMessage({
        id: 'display_settings.tz.auto',
        defaultMessage: 'Auto',
    }),
    defineMessage({
        id: 'display_settings.tz.manual',
        defaultMessage: 'Manual',
    }),
];

const TEAM_MEMBERS_ONLY_FOOTER = defineMessage({
    id: 'settings_display.team_members_only.desc',
    defaultMessage: 'Hides direct messages with people outside the selected team, and groups without anyone from it.',
});

type DisplayProps = {
    currentUser?: UserModel;
    hasMilitaryTimeFormat: boolean;
    isCRTEnabled: boolean;
    isCRTSwitchEnabled: boolean;
    isTeamMembersOnly: boolean;
    isThemeSwitchingEnabled: boolean;
}

const Display = ({currentUser, hasMilitaryTimeFormat, isCRTEnabled, isCRTSwitchEnabled, isTeamMembersOnly, isThemeSwitchingEnabled}: DisplayProps) => {
    const intl = useIntl();
    const theme = useTheme();

    const serverUrl = useServerUrl();
    const [teamMembersOnly, setTeamMembersOnly] = useState(isTeamMembersOnly);

    const timezone = useUserTimezoneProps(currentUser);

    const goToThemeSettings = usePreventDoubleTap(useCallback(() => {
        navigateToSettingsScreen(Screens.SETTINGS_DISPLAY_THEME);
    }, []));

    const goToClockDisplaySettings = usePreventDoubleTap(useCallback(() => {
        navigateToSettingsScreen(Screens.SETTINGS_DISPLAY_CLOCK);
    }, []));

    const goToTimezoneSettings = usePreventDoubleTap(useCallback(() => {
        navigateToSettingsScreen(Screens.SETTINGS_DISPLAY_TIMEZONE);
    }, []));

    const goToCRTSettings = usePreventDoubleTap(useCallback(() => {
        navigateToSettingsScreen(Screens.SETTINGS_DISPLAY_CRT);
    }, []));

    const currentUserId = currentUser?.id;
    const toggleTeamMembersOnly = useCallback(async (enabled: boolean) => {
        if (!currentUserId) {
            return;
        }

        setTeamMembersOnly(enabled);
        const {error} = await savePreference(serverUrl, [{
            category: Preferences.CATEGORIES.SIDEBAR_SETTINGS,
            name: Preferences.CHANNEL_SIDEBAR_TEAM_MEMBERS_ONLY,
            user_id: currentUserId,
            value: String(enabled),
        }]);
        if (error) {
            setTeamMembersOnly(!enabled);
        }
    }, [currentUserId, serverUrl]);

    useAndroidHardwareBackHandler(Screens.SETTINGS_DISPLAY, navigateBack);

    return (
        <SettingContainer testID='display_settings'>
            <SettingBlock>
                {isThemeSwitchingEnabled && (
                    <SettingItem
                        optionName='theme'
                        onPress={goToThemeSettings}
                        info={getThemeName(intl, theme.type)}
                        testID='display_settings.theme.option'
                    />
                )}
                <SettingItem
                    optionName='clock'
                    onPress={goToClockDisplaySettings}
                    info={intl.formatMessage(hasMilitaryTimeFormat ? TIME_FORMAT[1] : TIME_FORMAT[0])}
                    testID='display_settings.clock_display.option'
                />
                <SettingItem
                    optionName='timezone'
                    onPress={goToTimezoneSettings}
                    info={intl.formatMessage(timezone.useAutomaticTimezone ? TIMEZONE_FORMAT[0] : TIMEZONE_FORMAT[1])}
                    testID='display_settings.timezone.option'
                />
                {isCRTSwitchEnabled && (
                    <SettingItem
                        optionName='crt'
                        onPress={goToCRTSettings}
                        info={intl.formatMessage(isCRTEnabled ? CRT_FORMAT[0] : CRT_FORMAT[1])}
                        testID='display_settings.crt.option'
                    />
                )}
            </SettingBlock>
            <SettingBlock footerText={TEAM_MEMBERS_ONLY_FOOTER}>
                <SettingOption
                    action={toggleTeamMembersOnly}
                    label={intl.formatMessage({id: 'settings_display.team_members_only.label', defaultMessage: "Only show the team's members in chats"})}
                    selected={teamMembersOnly}
                    testID='display_settings.team_members_only.toggle'
                    type='toggle'
                />
            </SettingBlock>
        </SettingContainer>
    );
};

export default Display;
