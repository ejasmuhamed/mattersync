// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React from 'react';
import {View} from 'react-native';

import FormattedText from '@components/formatted_text';
import CustomStatusSuggestion from '@screens/custom_status/components/custom_status_suggestion';
import {changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

type Props = {
    onHandleClear: (status: UserCustomStatus) => void;
    onHandleSuggestionClick: (status: UserCustomStatus) => void;
    recentCustomStatuses: UserCustomStatus[];
    theme: Theme;
}

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => {
    return {
        separator: {
            marginTop: 24,
        },
        title: {
            ...typography('Body', 100, 'SemiBold'),
            marginBottom: 8,
            color: changeOpacity(theme.centerChannelColor, 0.64),
            marginLeft: 16,
        },
        block: {
            borderRadius: 12,
            overflow: 'hidden',
        },
    };
});

const RecentCustomStatuses = ({onHandleClear, onHandleSuggestionClick, recentCustomStatuses, theme}: Props) => {
    const style = getStyleSheet(theme);

    if (recentCustomStatuses.length === 0) {
        return null;
    }

    return (
        <>
            <View style={style.separator}/>
            <View testID='custom_status.recents'>
                <FormattedText
                    id={'custom_status.suggestions.recent_title'}
                    defaultMessage='Recent'
                    style={style.title}
                />
                <View style={style.block}>
                    {recentCustomStatuses.map((status: UserCustomStatus, index: number) => (
                        <CustomStatusSuggestion
                            key={`${status.text}-${index.toString()}`}
                            handleSuggestionClick={onHandleSuggestionClick}
                            handleClear={onHandleClear}
                            emoji={status?.emoji}
                            text={status?.text}
                            theme={theme}
                            separator={index !== recentCustomStatuses.length - 1}
                            duration={status.duration}
                            expires_at={status.expires_at}
                            testIdPrefix='custom_status.recent_custom_status_suggestion'
                        />
                    ))}
                </View>
            </View >
        </>
    );
};

export default RecentCustomStatuses;
