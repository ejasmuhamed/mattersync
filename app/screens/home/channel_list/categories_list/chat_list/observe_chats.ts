// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {combineLatest, of as of$, type Observable} from 'rxjs';
import {map, switchMap} from 'rxjs/operators';

import {queryCategoriesByTeamIds} from '@queries/servers/categories';
import {queryAllMyChannelsForTeam} from '@queries/servers/channel';

import {filterManagedDuplicates, observeCategoryData, sortCategories} from '../categories/helpers/observe_flattened_categories';

import {sortChats, type Chat, type ChatCategory} from './helpers';

import type {CategoryData} from '../categories/helpers/flatten_categories';
import type Database from '@nozbe/watermelondb/Database';

export type ChatListData = {
    chats: Chat[];
    categories: ChatCategory[];
    unreadIds: Set<string>;
};

const EMPTY: ChatListData = {chats: [], categories: [], unreadIds: new Set()};

const toChatList = (categoriesData: CategoryData[], lastPostAts: Map<string, number>): ChatListData => {
    const chats = new Map<string, Chat>();
    const unreadIds = new Set<string>();
    const categories: ChatCategory[] = [];

    for (const {category, sortedChannels, allUnreadChannels} of filterManagedDuplicates(categoriesData)) {
        categories.push({
            id: category.id,
            type: category.type,
            displayName: category.displayName,
            channelIds: new Set(sortedChannels.map((c) => c.id)),
        });
        for (const channel of sortedChannels) {
            chats.set(channel.id, {channel, lastPostAt: lastPostAts.get(channel.id) || channel.createAt});
        }
        for (const channel of allUnreadChannels) {
            unreadIds.add(channel.id);
        }
    }

    return {chats: sortChats([...chats.values()]), categories, unreadIds};
};

/**
 * Every visible channel of the team in one list, most recent first. Which channels are visible
 * (archived, closed or auto-closed direct messages) follows the same rules as the categories.
 */
export const observeChats = (database: Database, currentUserId: string, locale: string, teamId: string): Observable<ChatListData> => {
    const lastPostAtById = queryAllMyChannelsForTeam(database, teamId).observeWithColumns(['last_post_at']).pipe(
        map((myChannels) => new Map(myChannels.map((mc) => [mc.id, mc.lastPostAt]))),
    );

    return queryCategoriesByTeamIds(database, [teamId]).observeWithColumns(['sort_order', 'display_name']).pipe(
        switchMap((categories) => {
            if (!categories.length) {
                return of$(EMPTY);
            }

            const data = sortCategories(categories).map((c) => observeCategoryData(c, database, currentUserId, locale, false));
            return combineLatest([combineLatest(data), lastPostAtById]).pipe(
                map(([categoriesData, lastPostAts]) => toChatList(categoriesData, lastPostAts)),
            );
        }),
    );
};
