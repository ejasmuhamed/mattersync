// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

/**
 * Pending posts whose attachments are still uploading.
 *
 * Kept in memory on purpose: a post left behind by a closed app is no longer uploading, so it shows as
 * failed and can be sent again.
 */
class UploadingPostsStoreSingleton {
    private clientIdsByPost = new Map<string, string[]>();

    add = (postId: string, clientIds: string[]) => {
        this.clientIdsByPost.set(postId, clientIds);
    };

    remove = (postId: string) => {
        this.clientIdsByPost.delete(postId);
    };

    has = (postId: string) => this.clientIdsByPost.has(postId);

    getClientIds = (postId: string) => this.clientIdsByPost.get(postId) ?? [];
}

const UploadingPostsStore = new UploadingPostsStoreSingleton();
export default UploadingPostsStore;
