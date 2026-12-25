// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import {withDatabase} from '@nozbe/watermelondb/react';
import React from 'react';

import {withTeams} from '@components/team_sidebar/team_list';
import {withTeamStatus} from '@components/team_sidebar/team_list/team_item';

import TeamCard from './team_card';

import type MyTeamModel from '@typings/database/models/servers/my_team';

type Props = {
    myOrderedTeams: MyTeamModel[];
}

const EnhancedTeamCard = withDatabase(withTeamStatus(TeamCard));

/** The user's teams, in their chosen order, to switch between. */
const TeamSwitcher = ({myOrderedTeams}: Props) => (
    <>
        {myOrderedTeams.map((myTeam) => (
            <EnhancedTeamCard
                key={myTeam.id}
                myTeam={myTeam}
            />
        ))}
    </>
);

export default withDatabase(withTeams(TeamSwitcher));
