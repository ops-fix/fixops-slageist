"use strict";
/**
 * GitHub Integration Types
 * GitHub 整合相關的型別定義
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.GitHubEventType = void 0;
/**
 * GitHub 事件類型
 */
var GitHubEventType;
(function (GitHubEventType) {
    GitHubEventType["PUSH"] = "push";
    GitHubEventType["PULL_REQUEST"] = "pull_request";
    GitHubEventType["PULL_REQUEST_REVIEW"] = "pull_request_review";
    GitHubEventType["COMMIT_COMMENT"] = "commit_comment";
    GitHubEventType["CREATE"] = "create";
    GitHubEventType["DELETE"] = "delete";
    GitHubEventType["RELEASE"] = "release";
    GitHubEventType["WORKFLOW_RUN"] = "workflow_run";
    GitHubEventType["CHECK_RUN"] = "check_run";
    GitHubEventType["CHECK_SUITE"] = "check_suite";
    GitHubEventType["STATUS"] = "status";
})(GitHubEventType || (exports.GitHubEventType = GitHubEventType = {}));
