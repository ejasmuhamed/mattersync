// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {useNavigationHeader, useSettingsHeaderOptions} from '@hooks/navigation_header';
import {usePropsFromParams} from '@hooks/props_from_params';
import SettingsAboutScreen from '@screens/settings/about';

type Props = {
    headerTitle?: string;
};

export default function SettingsAboutRoute() {
    const {headerTitle} = usePropsFromParams<Props>();
    const settingsHeaderOptions = useSettingsHeaderOptions('close.about.button');

    useNavigationHeader({
        showWhenPushed: true,
        headerOptions: {
            headerTitle,
            ...settingsHeaderOptions,
        },
    });

    return (<SettingsAboutScreen/>);
}
