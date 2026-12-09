import { getToken } from "./auth.js";
import { BridgeClient } from "./bridge.js";
import { CodespacesClient } from "./codespaces.js";
import { GithubClient } from "./github.js";
import { Workspace } from "./workspace.js";

export const github = new GithubClient(getToken());
export const bridge = new BridgeClient(getToken);
export const codespaces = new CodespacesClient(getToken);
export const workspace = new Workspace({ github, bridge });
