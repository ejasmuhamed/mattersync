// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {ALL_TEAMS_ID} from '@constants/team';
import {filterFileExtensions, type FileFilter} from '@utils/file';

const MODIFIERS_REGEX = /(?:^|\s)-?(?:from|channel|in|on|before|after|ext):/i;
const UNFINISHED_MODIFIER_REGEX = /(?:^|\s)-?(?:from|channel|in|on|before|after|ext):\s*$/i;
const CHANNEL_OR_USER_REGEX = /(?:^|\s)-?(?:from|channel|in):/i;
const MIN_LIVE_SEARCH_LENGTH = 2;

export const getSearchParams = (terms: string, filterValue?: FileFilter) => {
    const fileExtensions = filterFileExtensions(filterValue);
    const extensionTerms = fileExtensions ? ' ' + fileExtensions : '';
    return {
        terms: terms.replace(/[\u201C\u201D]/g, '"') + extensionTerms,
        is_or_search: false,
        include_deleted_channels: true,
    };
};

/** What to look for in channel and people names. Modifiers and hashtags only mean something for messages. */
export const getChannelTerm = (searchValue: string) => {
    const term = searchValue.trim();
    return MODIFIERS_REGEX.test(term) || term.startsWith('#') ? '' : term.replace(/["\u201C\u201D]/g, '');
};

/** Whether there is enough typed to look for messages before the user submits. */
export const canSearchWhileTyping = (searchValue: string) => {
    return searchValue.trim().length >= MIN_LIVE_SEARCH_LENGTH && !UNFINISHED_MODIFIER_REGEX.test(searchValue);
};

/** All teams when the server allows it. A channel or person in the search belongs to the current team. */
export const getSearchTeamId = (searchValue: string, currentTeamId: string, crossTeamSearchEnabled: boolean) => {
    return crossTeamSearchEnabled && !CHANNEL_OR_USER_REGEX.test(searchValue) ? ALL_TEAMS_ID : currentTeamId;
};
