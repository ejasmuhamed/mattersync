// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {useIntl} from 'react-intl';

import {useNavigationHeader, useSettingsHeaderOptions} from '@hooks/navigation_header';
import SettingsDisplayScreen from '@screens/settings/display';

export default function SettingsDisplayRoute() {
    const intl = useIntl();
    const settingsHeaderOptions = useSettingsHeaderOptions('close.display_settings.button');

    useNavigationHeader({
        showWhenPushed: true,
        headerOptions: {
            headerTitle: intl.formatMessage({id: 'settings.display', defaultMessage: 'Display'}),
            ...settingsHeaderOptions,
        },
    });

    return (<SettingsDisplayScreen/>);
}
