// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {withDatabase, withObservables} from '@nozbe/watermelondb/react';
import {combineLatest, of as of$} from 'rxjs';
import {distinctUntilChanged, map, shareReplay, switchMap} from 'rxjs/operators';

import {queryAIBots} from '@agents/database/queries/bot';
import {observeIsAgentsEnabled} from '@agents/database/queries/version';
import {Preferences} from '@constants';
import DatabaseManager from '@database/manager';
import {getDisplayNamePreferenceAsBool, getSidebarPreferenceAsBool} from '@helpers/api/preference';
import {DEFAULT_LOCALE} from '@i18n';
import WebsocketManager from '@managers/websocket_manager';
import {queryDisplayNamePreferences, querySidebarPreferences} from '@queries/servers/preference';
import {observeCurrentTeamId} from '@queries/servers/system';
import {observeCurrentUser} from '@queries/servers/user';
import {getUserTimezone} from '@utils/user';

import ChatList from './chat_list';
import {observeChats} from './observe_chats';
import {observePeopleIds, observeTeamChats, withoutTeamLimit} from './observe_team_chats';

import type {WithDatabaseArgs} from '@typings/database/database';

const enhanced = withObservables([], ({database}: WithDatabaseArgs) => {
    const currentUser = observeCurrentUser(database);
    const user = currentUser.pipe(
        map((u) => ({id: u?.id ?? '', locale: u?.locale || DEFAULT_LOCALE})),
        distinctUntilChanged((a, b) => a.id === b.id && a.locale === b.locale),
    );
    const teamId = observeCurrentTeamId(database);
    const isTeamMembersOnly = querySidebarPreferences(database, Preferences.CHANNEL_SIDEBAR_TEAM_MEMBERS_ONLY).observeWithColumns(['value']).pipe(
        map((prefs) => getSidebarPreferenceAsBool(prefs, Preferences.CHANNEL_SIDEBAR_TEAM_MEMBERS_ONLY)),
        distinctUntilChanged(),
    );
    const data = combineLatest([user, teamId, isTeamMembersOnly]).pipe(
        switchMap(([{id, locale}, team, isLimited]) => {
            const chats = observeChats(database, id, locale, team);
            return isLimited ? observeTeamChats(database, id, team, chats) : withoutTeamLimit(chats);
        }),
        shareReplay({bufferSize: 1, refCount: true}),
    );

    const agents = observeIsAgentsEnabled(database).pipe(
        distinctUntilChanged(),
        switchMap((enabled) => (enabled ? queryAIBots(database).observeWithColumns(['display_name', 'last_icon_update']) : of$([]))),
    );

    return {
        agents,
        agentsEnabled: observeIsAgentsEnabled(database),
        chats: data.pipe(map((d) => d.chats)),
        categories: data.pipe(map((d) => d.categories)),
        unreadIds: data.pipe(map((d) => d.unreadIds)),
        isConnected: WebsocketManager.observeWebsocketState(DatabaseManager.getServerUrlForDatabase(database) ?? '').pipe(
            map((state) => state === 'connected'),
            distinctUntilChanged(),
        ),
        isMilitaryTime: queryDisplayNamePreferences(database).observeWithColumns(['value']).pipe(
            switchMap((prefs) => of$(getDisplayNamePreferenceAsBool(prefs, Preferences.USE_MILITARY_TIME))),
        ),
        timezone: currentUser.pipe(map((u) => getUserTimezone(u))),
        currentUserId: user.pipe(map((u) => u.id)),
        peopleIds: observePeopleIds(data),
        teamId,
    };
});

export default withDatabase(enhanced(ChatList));
