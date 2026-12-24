// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React from 'react';
import {defineMessage, useIntl} from 'react-intl';
import {Text, type StyleProp, type TextStyle} from 'react-native';

import {isSameYear, isToday, isYesterday, toMilliseconds} from '@utils/datetime';
import {getFormattedTime} from '@utils/time';

type Props = {
    isMilitaryTime: boolean;
    style: StyleProp<TextStyle>;
    testID: string;
    timezone: UserTimezone | string;
    value: number;
}

const yesterday = defineMessage({id: 'date_separator.yesterday', defaultMessage: 'Yesterday'});
const WEEK = toMilliseconds({days: 6});

const ChatTime = ({isMilitaryTime, style, testID, timezone, value}: Props) => {
    const {formatDate, formatMessage} = useIntl();
    const date = new Date(value);

    let text;
    if (isToday(date)) {
        text = getFormattedTime(isMilitaryTime, timezone, value);
    } else if (isYesterday(date)) {
        text = formatMessage(yesterday);
    } else if (Date.now() - value < WEEK) {
        text = formatDate(date, {weekday: 'long'});
    } else {
        text = formatDate(date, isSameYear(date) ? {month: 'short', day: 'numeric'} : {year: 'numeric', month: 'short', day: 'numeric'});
    }

    return (
        <Text
            style={style}
            testID={testID}
        >
            {text}
        </Text>
    );
};

export default ChatTime;
