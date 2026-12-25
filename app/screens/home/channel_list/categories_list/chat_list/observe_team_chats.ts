// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {combineLatest, of as of$, type Observable} from 'rxjs';
import {distinctUntilChanged, map, switchMap} from 'rxjs/operators';

import {General} from '@constants';
import DatabaseManager from '@database/manager';
import {queryChannelMembersByChannelIds} from '@queries/servers/channel';
import {queryTeamMemberships} from '@queries/servers/team';
import {queryBotsByIds} from '@queries/servers/user';
import CheckedTeamMembersStore from '@store/checked_team_members_store';
import {getUserIdFromChannelName} from '@utils/user';

import type {Chat} from './helpers';
import type {ChatListData} from './observe_chats';
import type Database from '@nozbe/watermelondb/Database';

/** The other people in each direct or group chat. */
export type ChatPeople = Map<string, string[]>;

export type TeamChatListData = ChatListData & {

    // Everyone whose membership decides whether a chat shows; empty when the chat list isn't limited to the team.
    peopleIds: string[];
};

const NO_PEOPLE: string[] = [];

export const getPeopleIds = (people: ChatPeople) => [...new Set([...people.values()].flat())].sort();

/**
 * Hides the direct chats with people outside the team, and the groups without anyone from it.
 * Channels, agents and other bots, and the user's own chat always show.
 */
export const limitToTeam = (data: ChatListData, people: ChatPeople, shownIds: Set<string>): ChatListData => {
    const isShown = ({channel}: Chat) => {
        const ids = people.get(channel.id);
        return !ids?.length || ids.some((id) => shownIds.has(id));
    };
    const chats = data.chats.filter(isShown);
    if (chats.length === data.chats.length) {
        return data;
    }

    const hiddenIds = new Set(data.chats.filter((c) => !isShown(c)).map((c) => c.channel.id));
    return {
        ...data,
        chats,
        unreadIds: new Set([...data.unreadIds].filter((id) => !hiddenIds.has(id))),
    };
};

const observeChatPeople = (database: Database, currentUserId: string, chats: Chat[]): Observable<ChatPeople> => {
    const direct: ChatPeople = new Map();
    const groupIds: string[] = [];
    for (const {channel} of chats) {
        if (channel.type === General.DM_CHANNEL) {
            const teammateId = getUserIdFromChannelName(currentUserId, channel.name);
            direct.set(channel.id, teammateId === currentUserId ? [] : [teammateId]);
        } else if (channel.type === General.GM_CHANNEL) {
            groupIds.push(channel.id);
        }
    }

    if (!groupIds.length) {
        return of$(direct);
    }

    return queryChannelMembersByChannelIds(database, groupIds).observe().pipe(
        map((members) => {
            const people: ChatPeople = new Map(direct);
            for (const {channelId, userId} of members) {
                if (userId !== currentUserId) {
                    people.set(channelId, [...(people.get(channelId) ?? []), userId]);
                }
            }
            return people;
        }),
    );
};

const observeLimitedChats = (database: Database, serverUrl: string, teamId: string, data: ChatListData, people: ChatPeople): Observable<TeamChatListData> => {
    const peopleIds = getPeopleIds(people);
    if (!peopleIds.length) {
        return of$({...data, peopleIds});
    }

    const memberIds = queryTeamMemberships(database, teamId, peopleIds).observe().pipe(map((members) => members.map((m) => m.userId)));
    const botIds = queryBotsByIds(database, peopleIds).observe().pipe(map((bots) => bots.map((b) => b.id)));

    return combineLatest([memberIds, botIds, CheckedTeamMembersStore.observeIsChecked(serverUrl, teamId)]).pipe(
        map(([members, bots, isChecked]) => {
            // Nobody is known yet: showing everyone is better than an empty list while offline.
            if (!isChecked && !members.length) {
                return {...data, peopleIds};
            }

            return {...limitToTeam(data, people, new Set([...members, ...bots])), peopleIds};
        }),
    );
};

export const observeTeamChats = (database: Database, currentUserId: string, teamId: string, data$: Observable<ChatListData>): Observable<TeamChatListData> => {
    const serverUrl = DatabaseManager.getServerUrlForDatabase(database) ?? '';

    return data$.pipe(
        switchMap((data) => observeChatPeople(database, currentUserId, data.chats).pipe(
            switchMap((people) => observeLimitedChats(database, serverUrl, teamId, data, people)),
        )),
    );
};

export const withoutTeamLimit = (data$: Observable<ChatListData>): Observable<TeamChatListData> => {
    return data$.pipe(map((data) => ({...data, peopleIds: NO_PEOPLE})));
};

export const observePeopleIds = (data$: Observable<TeamChatListData>) => {
    return data$.pipe(
        map((d) => d.peopleIds),
        distinctUntilChanged((a, b) => a.length === b.length && a.every((id, i) => id === b[i])),
    );
};
