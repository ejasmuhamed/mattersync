// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {canSearchWhileTyping, getChannelTerm} from './utils';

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
