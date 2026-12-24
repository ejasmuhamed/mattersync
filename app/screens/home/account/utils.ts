// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {DeviceEventEmitter} from 'react-native';

import {Events, Screens} from '@constants';
import {navigateToScreen} from '@screens/navigation';

export const openEditProfile = (isTablet: boolean) => {
    if (isTablet) {
        DeviceEventEmitter.emit(Events.ACCOUNT_SELECT_TABLET_VIEW, Screens.EDIT_PROFILE);
        return;
    }
    navigateToScreen(Screens.EDIT_PROFILE);
};
