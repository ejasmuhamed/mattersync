// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React from 'react';
import {useIntl} from 'react-intl';
import {Pressable, Text} from 'react-native';

import ProfilePicture from '@components/profile_picture';
import usePressableOpacityStyle from '@hooks/use_pressable_opacity';
import {openEditProfile} from '@screens/home/account/utils';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {getGroupedColors} from '@utils/theme/grouped';
import {typography} from '@utils/typography';

import type UserModel from '@typings/database/models/servers/user';

type Props = {
    isTablet: boolean;
    user: UserModel;
    showFullName: boolean;
    theme: Theme;
};

const PICTURE_SIZE = 112;

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => {
    const {background} = getGroupedColors(theme);

    return {
        container: {
            alignItems: 'center',
            paddingBottom: 24,
        },
        status: {
            right: 6,
            bottom: 6,
            borderColor: background,
            backgroundColor: background,
        },
        name: {
            color: theme.centerChannelColor,
            marginTop: 12,
            textAlign: 'center',
            ...typography('Heading', 700, 'SemiBold'),
        },
        username: {
            color: changeOpacity(theme.centerChannelColor, 0.64),
            marginTop: 2,
            textAlign: 'center',
            ...typography('Body', 200),
        },
    };
});

const AccountUserInfo = ({isTablet, user, showFullName, theme}: Props) => {
    const intl = useIntl();
    const styles = getStyleSheet(theme);
    const pressableStyle = usePressableOpacityStyle(styles.container);
    const nickName = user.nickname ? ` (${user.nickname})` : '';
    const fullName = `${user.firstName} ${user.lastName}${nickName}`.trim();
    const showName = showFullName && Boolean(fullName);
    const testID = `account.user_info.${user.id}`;

    return (
        <Pressable
            accessibilityHint={intl.formatMessage({id: 'account.your_profile', defaultMessage: 'Your Profile'})}
            accessibilityRole='button'
            onPress={() => openEditProfile(isTablet)}
            style={pressableStyle}
            testID={testID}
        >
            <ProfilePicture
                size={PICTURE_SIZE}
                iconSize={28}
                showStatus={true}
                author={user}
                statusStyle={styles.status}
                statusSize={24}
                testID={`${testID}.profile_picture`}
            />
            {showName &&
            <Text
                numberOfLines={2}
                style={styles.name}
                testID={`${testID}.display_name`}
            >
                {fullName}
            </Text>
            }
            <Text
                numberOfLines={1}
                style={showName ? styles.username : styles.name}
                testID={`${testID}.username`}
            >
                {`@${user.username}`}
            </Text>
        </Pressable>
    );
};

export default AccountUserInfo;
