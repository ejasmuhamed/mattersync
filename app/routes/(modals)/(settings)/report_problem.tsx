// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {useNavigationHeader, useSettingsHeaderOptions} from '@hooks/navigation_header';
import {usePropsFromParams} from '@hooks/props_from_params';
import SettingsReportProblem from '@screens/report_a_problem';

type Props = {
    title: string;
}

export default function SettingsReportProblemRoute() {
    const settingsHeaderOptions = useSettingsHeaderOptions('close.report_problem.button');
    const {title} = usePropsFromParams<Props>();

    useNavigationHeader({
        showWhenPushed: true,
        headerOptions: {
            headerTitle: title,
            ...settingsHeaderOptions,
        },
    });

    return (<SettingsReportProblem/>);
}
