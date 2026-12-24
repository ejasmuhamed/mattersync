// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import React, {type Dispatch, type RefObject, type SetStateAction} from 'react';

import Modifiers from './modifiers';
import RecentSearches from './recent_searches';

import type {SearchRef} from '@components/search';
import type TeamSearchHistoryModel from '@typings/database/models/servers/team_search_history';
import type {SharedValue} from 'react-native-reanimated';

type Props = {
    recentSearches: TeamSearchHistoryModel[];
    scrollEnabled: SharedValue<boolean>;
    searchValue?: string;
    setRecentValue: Dispatch<SetStateAction<string>>;
    searchRef: RefObject<SearchRef | null>;
    setSearchValue: Dispatch<SetStateAction<string>>;
    teamName: string;
}

const Initial = ({recentSearches, scrollEnabled, searchValue, setRecentValue, searchRef, teamName, setSearchValue}: Props) => {
    const showRecentSearches = Boolean(recentSearches.length);
    return (
        <>
            <Modifiers
                searchValue={searchValue}
                searchRef={searchRef}
                setSearchValue={setSearchValue}
                scrollEnabled={scrollEnabled}
            />
            {showRecentSearches &&
                <RecentSearches
                    recentSearches={recentSearches}
                    setRecentValue={setRecentValue}
                    teamName={teamName}
                />
            }
        </>
    );
};

export default Initial;
