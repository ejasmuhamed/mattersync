// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {useMemo} from 'react';
import {Keyboard, type StyleProp, View, type ViewStyle} from 'react-native';

import FormattedText from '@components/formatted_text';
import {useTheme} from '@context/theme';
import FilteredList from '@screens/find_channels/filtered_list';
import {makeStyleSheetFromTheme} from '@utils/theme';
import {typography} from '@utils/typography';

import {getChannelTerm} from './utils';

const MAX_CHANNELS = 5;

const getStyleSheet = makeStyleSheetFromTheme((theme: Theme) => ({
    title: {
        color: theme.centerChannelColor,
        paddingVertical: 12,
        ...typography('Heading', 300, 'SemiBold'),
    },
}));

const close = async () => Keyboard.dismiss();
const onLoading = () => undefined;

type Props = {
    searchValue: string;
    style?: StyleProp<ViewStyle>;
};

/** The channels and people that match what is typed in the search box. */
const ChannelMatches = ({searchValue, style}: Props) => {
    const theme = useTheme();
    const styles = getStyleSheet(theme);
    const term = getChannelTerm(searchValue);
    const header = useMemo(() => (
        <FormattedText
            id='mobile.search.channels_and_people'
            defaultMessage='Channels and people'
            style={styles.title}
        />
    ), [styles.title]);

    if (!term) {
        return null;
    }

    return (
        <View style={style}>
            <FilteredList
                close={close}
                embeddedHeader={header}
                embeddedLimit={MAX_CHANNELS}
                loading={false}
                onLoading={onLoading}
                term={term}
                testID='search.channel_matches'
            />
        </View>
    );
};

export default ChannelMatches;
