// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React from 'react';
import {type StyleProp, type TextStyle, View, type ViewStyle} from 'react-native';

import FormattedDate, {type FormattedDateFormat} from '@components/formatted_date';
import FormattedText from '@components/formatted_text';
import {getBubbleTheme} from '@components/post_list/post/bubble/utils';
import {useTheme} from '@context/theme';
import {isSameYear, isToday, isYesterday} from '@utils/datetime';
import {blendColors, changeOpacity, makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

type DateSeparatorProps = {
    date: number | Date;

    /** Sits on the chat wallpaper, so the pill takes the color of the bubbles around it. */
    onWallpaper?: boolean;
    style?: StyleProp<Intersection<TextStyle, ViewStyle>>;
    timezone?: string | null;
};

type RecentDateProps = Omit<DateSeparatorProps, 'onWallpaper' | 'style'> & {
    style: StyleProp<TextStyle>;
};

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => {
    return {
        container: {
            alignItems: 'center',
            marginVertical: 8,
        },
        pill: {
            backgroundColor: blendColors(theme.centerChannelBg, theme.centerChannelColor, 0.08),
            borderRadius: 12,
            paddingHorizontal: 12,
            paddingVertical: 4,
        },
        date: {
            color: changeOpacity(theme.centerChannelColor, 0.72),
            ...typography('Body', 75, 'SemiBold'),
        },
    };
});

const DATE_FORMATS = {
    withinYear: {month: 'short', day: 'numeric'},
    afterYear: {dateStyle: 'medium'},
} satisfies Record<string, FormattedDateFormat>;

const RecentDate = (props: RecentDateProps) => {
    const {date, ...otherProps} = props;
    const when = new Date(date);

    if (isToday(when)) {
        return (
            <FormattedText
                {...otherProps}
                id='date_separator.today'
                defaultMessage='Today'
            />
        );
    } else if (isYesterday(when)) {
        return (
            <FormattedText
                {...otherProps}
                id='date_separator.yesterday'
                defaultMessage='Yesterday'
            />
        );
    }

    const format: FormattedDateFormat = isSameYear(when, new Date()) ? DATE_FORMATS.withinYear : DATE_FORMATS.afterYear;

    return (
        <FormattedDate
            {...otherProps}
            format={format}
            value={date}
        />
    );
};

const DateSeparator = ({onWallpaper = false, ...props}: DateSeparatorProps) => {
    const theme = useTheme();
    const styles = getStyleSheet(theme);

    return (
        <View style={[styles.container, props.style as StyleProp<ViewStyle>]}>
            <View style={[styles.pill, onWallpaper && {backgroundColor: getBubbleTheme(theme, false).centerChannelBg}]}>
                <RecentDate
                    {...props}
                    style={styles.date}
                />
            </View>
        </View>
    );
};

export default React.memo(DateSeparator);
