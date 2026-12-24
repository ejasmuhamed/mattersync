// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {ALL_TEAMS_ID} from '@constants/team';

import {canSearchWhileTyping, getChannelTerm, getSearchTeamId} from './utils';

describe('getChannelTerm', () => {
    it('should look for channels by plain words only', () => {
        expect(getChannelTerm('  launch plan ')).toBe('launch plan');
        expect(getChannelTerm('"launch"')).toBe('launch');
        expect(getChannelTerm('from:maya plan')).toBe('');
        expect(getChannelTerm('plan in: town-square')).toBe('');
        expect(getChannelTerm('#plan')).toBe('');
        expect(getChannelTerm('main: plan')).toBe('main: plan');
    });
});

describe('canSearchWhileTyping', () => {
    it('should wait for two letters and a finished modifier', () => {
        expect(canSearchWhileTyping('p')).toBe(false);
        expect(canSearchWhileTyping('pl')).toBe(true);
        expect(canSearchWhileTyping('from:')).toBe(false);
        expect(canSearchWhileTyping('plan in: ')).toBe(false);
        expect(canSearchWhileTyping('from:maya')).toBe(true);
    });
});

describe('getSearchTeamId', () => {
    it('should search all teams only when enabled and no channel or person is named', () => {
        expect(getSearchTeamId('plan', 'team1', true)).toBe(ALL_TEAMS_ID);
        expect(getSearchTeamId('plan', 'team1', false)).toBe('team1');
        expect(getSearchTeamId('plan in:design', 'team1', true)).toBe('team1');
        expect(getSearchTeamId('from:lena plan', 'team1', true)).toBe('team1');
    });
});
