// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React from 'react';
import {Text, View} from 'react-native';

import {useTheme} from '@context/theme';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

import UserProfileLink from './label_link';

type Props = {
    title: string;
    description: string;
    testID?: string;
    type?: string;
    userId?: string;
};

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    container: {
        borderBottomColor: changeOpacity(theme.centerChannelColor, 0.08),
        borderBottomWidth: 1,
        gap: 2,
        paddingVertical: 8,
    },
    description: {
        color: theme.centerChannelColor,
        ...typography('Body', 200),
    },
    title: {
        color: changeOpacity(theme.centerChannelColor, 0.64),
        ...typography('Body', 75),
    },
}));

const UserProfileLabel = ({title, description, testID, type = 'text', userId}: Props) => {
    const styles = getStyleSheet(useTheme());
    let descriptionComponent;
    switch (type) {
        case 'url':
        case 'phone':
            descriptionComponent = (
                <UserProfileLink
                    description={description}
                    linkType={type}
                    testID={testID}
                    title={title}
                    userId={userId}
                />
            );
            break;
        case 'select':
        case 'multiselect':
            descriptionComponent = (
                <Text
                    style={styles.description}
                    testID={`${testID}.select`}
                >
                    {description}
                </Text>
            );
            break;
        case 'text':
        default:
            descriptionComponent = (
                <Text
                    style={styles.description}
                    testID={`${testID}.text`}
                >
                    {description}
                </Text>
            );
            break;
    }

    return (
        <View style={styles.container}>
            <Text
                style={styles.title}
                testID={`${testID}.title`}
                numberOfLines={1}
            >
                {title}
            </Text>
            {descriptionComponent}
        </View>
    );
};

export default UserProfileLabel;
