// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useCallback} from 'react';
import {useIntl} from 'react-intl';

import {handleGotoLocation} from '@actions/remote/command';
import SettingCard from '@components/settings/card';
import SettingItem from '@components/settings/item';
import {Screens} from '@constants';
import {useServerDisplayName, useServerUrl} from '@context/server';
import {usePreventDoubleTap} from '@hooks/utils';
import {openEditProfile} from '@screens/home/account/utils';
import {navigateToSettingsScreen} from '@screens/navigation';
import ReportProblem from '@screens/settings/report_problem';

type SettingsProps = {
    helpLink: string;
    isTablet: boolean;
    showHelp: boolean;
    siteName: string;
}

const Settings = ({helpLink, isTablet, showHelp, siteName}: SettingsProps) => {
    const intl = useIntl();
    const serverUrl = useServerUrl();
    const serverDisplayName = useServerDisplayName();
    const aboutTitle = intl.formatMessage({id: 'settings.about', defaultMessage: 'About {appTitle}'}, {appTitle: siteName || serverDisplayName});

    const goToProfile = usePreventDoubleTap(useCallback(() => {
        openEditProfile(isTablet);
    }, [isTablet]));

    const goToNotifications = usePreventDoubleTap(useCallback(() => {
        navigateToSettingsScreen(Screens.SETTINGS_NOTIFICATION);
    }, []));

    const goToDisplaySettings = usePreventDoubleTap(useCallback(() => {
        navigateToSettingsScreen(Screens.SETTINGS_DISPLAY);
    }, []));

    const goToAdvancedSettings = usePreventDoubleTap(useCallback(() => {
        navigateToSettingsScreen(Screens.SETTINGS_ADVANCED);
    }, []));

    const goToAbout = usePreventDoubleTap(useCallback(() => {
        navigateToSettingsScreen(Screens.ABOUT, {headerTitle: aboutTitle});
    }, [aboutTitle]));

    const openHelp = usePreventDoubleTap(useCallback(() => {
        handleGotoLocation(serverUrl, intl, helpLink);
    }, [helpLink, intl, serverUrl]));

    return (
        <>
            <SettingCard>
                <SettingItem
                    onPress={goToProfile}
                    optionName='profile'
                    testID='account.your_profile.option'
                />
                <SettingItem
                    onPress={goToNotifications}
                    optionName='notification'
                    testID='settings.notifications.option'
                />
                <SettingItem
                    onPress={goToDisplaySettings}
                    optionName='display'
                    testID='settings.display.option'
                />
                <SettingItem
                    onPress={goToAdvancedSettings}
                    optionName='advanced_settings'
                    testID='settings.advanced_settings.option'
                />
            </SettingCard>
            <SettingCard>
                {showHelp &&
                <SettingItem
                    onPress={openHelp}
                    optionName='help'
                    testID='settings.help.option'
                />
                }
                <ReportProblem/>
                <SettingItem
                    label={aboutTitle}
                    onPress={goToAbout}
                    optionName='about'
                    testID='settings.about.option'
                />
            </SettingCard>
        </>
    );
};

export default Settings;
