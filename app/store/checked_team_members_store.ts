// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {BehaviorSubject} from 'rxjs';
import {distinctUntilChanged, map} from 'rxjs/operators';

/**
 * Teams for which the server already said, since the app started, which people of the chat list belong to them.
 * Until then a person missing from the database may just be unknown, not an outsider.
 */
class CheckedTeamMembersStoreSingleton {
    private checked = new BehaviorSubject<ReadonlySet<string>>(new Set());

    private getKey = (serverUrl: string, teamId: string) => `${serverUrl}:${teamId}`;

    setChecked = (serverUrl: string, teamId: string) => {
        const key = this.getKey(serverUrl, teamId);
        if (!this.checked.value.has(key)) {
            this.checked.next(new Set([...this.checked.value, key]));
        }
    };

    observeIsChecked = (serverUrl: string, teamId: string) => {
        const key = this.getKey(serverUrl, teamId);
        return this.checked.pipe(map((teams) => teams.has(key)), distinctUntilChanged());
    };
}

const CheckedTeamMembersStore = new CheckedTeamMembersStoreSingleton();
export default CheckedTeamMembersStore;
