// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React from 'react';
import {StyleSheet, View} from 'react-native';

import SettingCard from '@components/settings/card';
import SettingSeparator from '@components/settings/separator';

import CustomStatus from './custom_status';
import Logout from './logout';
import Settings from './settings';
import UserPresence from './user_presence';

import type UserModel from '@typings/database/models/servers/user';

type AccountScreenProps = {
    user: UserModel;
    enableCustomUserStatuses: boolean;
    isTablet: boolean;
};

const styles = StyleSheet.create({
    container: {
        gap: 24,
    },
});

const AccountOptions = ({user, enableCustomUserStatuses, isTablet}: AccountScreenProps) => {
    return (
        <View style={styles.container}>
            <SettingCard>
                <UserPresence currentUser={user}/>
                <SettingSeparator/>
                {enableCustomUserStatuses &&
                <CustomStatus
                    isTablet={isTablet}
                    currentUser={user}
                />}
            </SettingCard>
            <Settings isTablet={isTablet}/>
            <SettingCard>
                <Logout/>
            </SettingCard>
        </View>
    );
};

export default AccountOptions;
