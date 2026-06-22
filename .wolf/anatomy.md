# anatomy.md

> Auto-maintained by OpenWolf. Last scanned: 2026-06-18T09:00:11.424Z
> Files: 545 tracked | Anatomy hits: 0 | Misses: 0

## ./

- `.codex-backend.log` (~2311 tok)
- `.dockerignore` — Docker ignore rules (~60 tok)
- `.gitattributes` — Git attributes (~38 tok)
- `.gitignore` — Git ignore rules (~777 tok)
- `.nvmrc` (~3 tok)
- `.prettierrc` — Prettier configuration (~130 tok)
- `.webui_secret_key` (~5 tok)
- `初版判定.md` — LibreChat 初版判定 (~2179 tok)
- `飞书SSO与系统界面集成方案.md` — 飞书 SSO 与系统界面无感集成方案 (~1017 tok)
- `数据存储与多用户隔离结论.md` — LibreChat 数据存储与多用户隔离结论 (~2727 tok)
- `智能体Harness问题排查与改造方案.md` — 智能体 Harness 问题排查与改造方案 (~956 tok)
- `AGENTS.md` (~3 tok)
- `CLAUDE.md` — OpenWolf (~2313 tok)
- `deploy-compose.yml` — Docker Compose: 8 services (~700 tok)
- `docker-compose.override.yml.example` — Please consult our docs for more info: https://www.librechat.ai/docs/configuration/docker_override (~1530 tok)
- `docker-compose.yml` — Docker Compose services (~589 tok)
- `Dockerfile` — Docker container definition (~817 tok)
- `Dockerfile.dev` — v0.8.6 (~858 tok)
- `Dockerfile.multi` — Dockerfile.multi (~1214 tok)
- `eslint.config.mjs` — ESLint flat configuration (~3056 tok)
- `feishu-callback-对接说明.md` — `/auth/feishu/callback` 回调逻辑对接说明 (~1440 tok)
- `K8s-Agent运行时序与部署建议.md` — LibreChat K8s Agent 运行时序与部署建议 (~1713 tok)
- `librechat.example.yaml` — For more information, see the Configuration Guide: (~11962 tok)
- `LICENSE` — Project license (~290 tok)
- `package.json` — Node.js package manifest (~2888 tok)
- `rag.yml` (~196 tok)
- `README.md` — Project documentation (~2890 tok)
- `README.zh.md` — ✨ 功能 (~2106 tok)
- `skillstore-agentweb-sequence.md` — SkillStore 与 AgentWeb 交互时序图 (~333 tok)
- `turbo.json` — Turborepo configuration (~301 tok)

## .claude/

- `settings.json` (~441 tok)

## .claude/rules/

- `openwolf.md` (~313 tok)

## .devcontainer/

- `devcontainer.json` (~120 tok)
- `docker-compose.yml` — Docker Compose services (~682 tok)
- `Dockerfile` — Docker container definition (~41 tok)

## .do/gitnexus/

- `Caddyfile` — Caddy reverse proxy with bearer token auth and automatic HTTPS. (~169 tok)
- `docker-compose.yml` — Docker Compose services (~874 tok)
- `Dockerfile` — Docker container definition (~577 tok)
- `entrypoint.sh` (~538 tok)
- `install-extensions.js` — Pre-install LadybugDB extensions (FTS + vector) into the Docker image's (~507 tok)

## .github/

- `CODE_OF_CONDUCT.md` — Contributor Covenant Code of Conduct (~1364 tok)
- `configuration-release.json` (~465 tok)
- `configuration-unreleased.json` (~459 tok)
- `CONTRIBUTING.md` — Contributor Guidelines (~2427 tok)
- `FUNDING.yml` — These are supported funding model platforms (~215 tok)
- `playwright.yml` — name: Playwright Tests (~676 tok)
- `pull_request_template.md` — Pull Request Template (~476 tok)
- `SECURITY.md` — Security Policy (~1130 tok)

## .github/ISSUE_TEMPLATE/

- `BUG-REPORT.yml` (~1073 tok)
- `FEATURE-REQUEST.yml` (~460 tok)
- `LOCIZE_TRANSLATION_ACCESS_REQUEST.yml` (~492 tok)
- `NEW-LANGUAGE-REQUEST.yml` (~381 tok)

## .github/scripts/

- `sync-helm-chart-tags.sh` (~1774 tok)

## .github/workflows/

- `a11y.yml` — CI: Lint for accessibility issues (~236 tok)
- `backend-review.yml` — CI: Backend Unit Tests (~4015 tok)
- `build.yml` — CI: Linux_Container_Workflow (~369 tok)
- `cache-integration-tests.yml` — CI: Cache Integration Tests (~1423 tok)
- `client.yml` — CI: Publish `@librechat/client` to NPM (~801 tok)
- `config-review.yml` — CI: Config Migration Tests (~1015 tok)
- `data-provider.yml` — CI: Publish `librechat-data-provider` to NPM (~539 tok)
- `data-schemas.yml` — CI: Publish `@librechat/data-schemas` to NPM (~813 tok)
- `deploy-dev.yml` — CI: Update Test Server (~442 tok)
- `deploy.yml` — CI: Deploy_GHRunner_Linux_ACI (~406 tok)
- `dev-branch-images.yml` — CI: Docker Dev Branch Images Build (~799 tok)
- `dev-images.yml` — CI: Docker Dev Images Build (~774 tok)
- `dev-staging-images.yml` — CI: Docker Dev Staging Images Build (~708 tok)
- `docker-smoke.yml` — CI: Docker Build Smoke Tests (~1451 tok)
- `eslint-ci.yml` — CI: ESLint Code Quality Checks (~1338 tok)
- `frontend-review.yml` — CI: Frontend Unit Tests (~2345 tok)
- `generate_embeddings.yml` — CI: 'generate_embeddings' (~158 tok)
- `gitnexus-cleanup-pr.yml` — Removes a PR's GitNexus index from the droplet when the PR is closed (~991 tok)
- `gitnexus-deploy.yml` — Deploys GitNexus indexes to a droplet via SSH + rsync. (~7944 tok)
- `gitnexus-index.yml` — ', 'LICENSE', '.github/**'] (~4033 tok)
- `gitnexus-pr-command.yml` — Responds to `/gitnexus index` comments on pull requests. (~1714 tok)
- `helmcharts.yml` — CI: Build Helm Charts on Tag (~1018 tok)
- `i18n-unused-keys.yml` — CI: Detect Unused i18next Strings (~1671 tok)
- `locize-i18n-sync.yml` — commit-message: "🌍 i18n: Update translation.json with latest translations" (~1054 tok)
- `main-image-workflow.yml` — CI: Docker Compose Build Latest Main Image Tag (Manual Dispatch) (~858 tok)
- `playwright-mock.yml` — ', 'packages/data-provider/tsconfig*.json', 'packages/data-provider/tsdown.config.mjs', 'packages/data-provider/package.json') }} (~1690 tok)
- `sync-helm-chart-tags.yml` — CI: Sync Helm Chart Tags (~795 tok)
- `tag-images.yml` — CI: Docker Images Build on Tag (~1083 tok)
- `unused-packages.yml` — CI: Detect Unused NPM Packages (~3876 tok)

## .husky/

- `lint-staged.config.js` (~52 tok)
- `pre-commit` (~24 tok)

## .playwright-mcp/

- `console-2026-06-12T03-34-40-916Z.log` (~604 tok)
- `console-2026-06-12T08-49-38-232Z.log` (~57652 tok)
- `console-2026-06-15T02-32-34-293Z.log` — Declares check (~1917 tok)
- `console-2026-06-16T08-25-33-297Z.log` (~682 tok)
- `console-2026-06-16T08-52-42-661Z.log` — Declares check (~1942 tok)
- `page-2026-06-12T03-34-42-197Z.yml` (~81 tok)
- `page-2026-06-12T03-44-09-095Z.yml` (~28594 tok)
- `page-2026-06-12T08-49-40-388Z.yml` (~18 tok)
- `page-2026-06-12T08-50-10-111Z.yml` (~2029 tok)
- `page-2026-06-12T08-50-48-157Z.yml` (~1794 tok)
- `page-2026-06-12T08-51-04-005Z.yml` (~1240 tok)
- `page-2026-06-15T02-32-35-136Z.yml` (~0 tok)
- `page-2026-06-16T08-25-34-131Z.yml` (~0 tok)
- `page-2026-06-16T08-26-16-270Z.yml` (~3944 tok)
- `page-2026-06-16T08-27-10-347Z.yml` (~4982 tok)
- `page-2026-06-16T08-52-43-695Z.yml` (~18 tok)
- `page-2026-06-16T08-53-22-668Z.yml` (~3944 tok)
- `page-2026-06-16T08-53-38-674Z.yml` (~5087 tok)
- `page-2026-06-16T08-58-21-501Z.yml` (~5341 tok)
- `page-2026-06-16T08-58-38-482Z.yml` (~5085 tok)
- `page-2026-06-16T08-58-57-847Z.yml` (~4008 tok)
- `page-2026-06-16T08-59-37-142Z.yml` (~4124 tok)
- `page-2026-06-16T09-00-12-214Z.yml` (~3977 tok)
- `page-2026-06-16T09-00-27-801Z.yml` (~5169 tok)
- `page-2026-06-16T09-00-50-238Z.yml` (~3976 tok)

## api/

- `jest.config.js` — Jest test configuration (~285 tok)
- `jsconfig.json` (~84 tok)
- `package.json` — Node.js package manifest (~1345 tok)
- `typedefs.js` (~20186 tok)

## api/app/

- `index.js` — Declares clients (~23 tok)

## api/app/clients/

- `BaseClient.js` — Declares crypto (~13656 tok)
- `index.js` — Declares TextStream (~42 tok)
- `OllamaClient.js` — API routes: GET (1 endpoints) (~1380 tok)
- `TextStream.js` — Declares TextStream (~503 tok)

## api/app/clients/prompts/

- `artifacts.js` — Declares dedent (~9190 tok)
- `createContextHandlers.js` — API routes: GET, POST (2 endpoints) (~1265 tok)
- `createVisionPrompt.js` — Generates a prompt instructing the user to describe an image in detail, tailored to different types of visual content. (~445 tok)
- `formatAgentMessages.spec.js` — Declares payload (~5220 tok)
- `formatGoogleInputs.js` — Formats an object to match the struct_val, list_val, string_val, float_val, and int_val format. (~399 tok)
- `formatGoogleInputs.spec.js` — Declares formatGoogleInputs (~2022 tok)
- `formatMessages.js` — Formats a message to OpenAI Vision API payload format. (~3174 tok)
- `formatMessages.spec.js` — Declares input (~2109 tok)
- `index.js` — Declares formatMessages (~118 tok)
- `summaryPrompts.js` — Declares _DEFAULT_SUMMARIZER_TEMPLATE (~466 tok)
- `truncate.js` — Truncates a given text to a specified maximum length, appending ellipsis and a notification (~520 tok)

## api/app/clients/prompts/shadcn-docs/

- `components.js` — Essential Components (~3650 tok)
- `generate.js` — Generate system prompt for AI-assisted React component creation (~474 tok)

## api/app/clients/specs/

- `BaseClient.test.js` — Declares actual (~14242 tok)
- `FakeClient.js` — Declares BaseClient (~1044 tok)

## api/app/clients/tools/

- `index.js` — Declares manifest (~296 tok)
- `manifest.js` — Declares availableTools (~120 tok)
- `manifest.json` (~1897 tok)

## api/app/clients/tools/structured/

- `AzureAISearch.js` — azureAISearchJsonSchema: jsonSchema (~1062 tok)
- `credentials.js` — Declares getApiKey (~95 tok)
- `DALLE3.js` — path: jsonSchema (~3049 tok)
- `FluxAPI.js` — FluxAPI - A tool for generating high-quality images from text prompts using the Flux API. (~6194 tok)
- `GeminiImageGen.js` — Configure proxy support for Google APIs (~4576 tok)
- `GoogleSearch.js` — googleSearchJsonSchema: jsonSchema (~662 tok)
- `OpenAIImageTools.js` — Replaces unwanted characters from the input string (~4000 tok)
- `OpenWeather.js` — Map user-friendly units to OpenWeather units. (~3341 tok)
- `StableDiffusion.js` — Generates image using stable diffusion webui's api (automatic1111) (~2222 tok)
- `TavilySearch.js` — Declares createTavilySearchTool (~737 tok)
- `TavilySearchResults.js` — tavilySearchJsonSchema: jsonSchema (~1246 tok)
- `TraversaalSearch.js` — Tool for the Traversaal AI search API, Ares. (~919 tok)
- `Wolfram.js` — axios: jsonSchema (~1602 tok)

## api/app/clients/tools/structured/specs/

- `DALLE3-proxy.spec.js` — Declares DALLE3 (~576 tok)
- `DALLE3.spec.js` — Declares OpenAI (~1806 tok)
- `GeminiImageGen-proxy.spec.js` — These tests verify the proxy wrapper behavior for GeminiImageGen. (~1078 tok)
- `GoogleSearch.spec.js` — Declares GoogleSearch (~413 tok)
- `imageTools-agent.spec.js` — Regression tests for image tool agent mode — verifies that invoke() returns (~4258 tok)
- `openWeather.integration.test.js` — __tests__/openWeather.integration.test.js (~2033 tok)
- `openweather.test.js` — __tests__/openweather.test.js (~2996 tok)
- `TavilySearchResults.spec.js` — Declares TavilySearchResults (~691 tok)

## api/app/clients/tools/util/

- `fileSearch.js` — * @param {Object} options (~2173 tok)
- `handleTools.js` — Validates the availability and authentication of tools for a user based on environment variables or user-specific plugin authentication values. (~5276 tok)
- `handleTools.test.js` — Declares mongoose (~4381 tok)
- `index.js` (~35 tok)

## api/cache/

- `banViolation.js` — Bans a user based on violation criteria. (~830 tok)
- `banViolation.spec.js` — Declares mongoose (~1346 tok)
- `clearPendingReq.js` — Clear or decrement pending requests from the cache. (~498 tok)
- `getLogStores.js` — Gets all cache stores that have TTL configured (~2353 tok)
- `index.js` — Declares getLogStores (~43 tok)
- `logViolation.js` — Logs the violation. (~428 tok)

## api/config/

- `index.js` — logger: getFlowStateManager, getActionFlowStateManager (~507 tok)
- `meiliLogger.js` — Determine the log directory. (~800 tok)
- `parsers.js` — Redacts sensitive information from a console message and trims it to a specified length if provided. (~3757 tok)
- `paths.js` — Declares path (~224 tok)
- `winston.js` — Determine the log directory. (~1679 tok)

## api/config/__tests__/

- `logToFile.spec.js` — Declares fs (~610 tok)
- `parsers.spec.js` — Declares SPLAT_SYMBOL (~3902 tok)

## api/db/

- `connect.js` — The maximum number of connections in the connection pool. (~971 tok)
- `index.js` — Declares mongoose (~155 tok)
- `index.spec.js` — Declares callOrder (~201 tok)
- `indexSync.js` — Deletes documents from MeiliSearch index that are missing the user field (~4029 tok)
- `indexSync.spec.js` — Unit tests for performSync() function in indexSync.js (~5220 tok)
- `models.js` — Declares mongoose (~51 tok)
- `utils.js` — Batch update documents in chunks to avoid timeouts on weak instances (~804 tok)
- `utils.spec.js` — Declares mongoose (~5914 tok)

## api/logs/

- `.0b4579d547d2558e3cd7e95d0577bd2205574474-audit.json` (~401 tok)
- `.7d682bb8e1e5f66d2714e43c57064cb5fc6891a7-audit.json` (~203 tok)
- `.da37d16e546bbd1248b3d2852e9c925faf05e0cd-audit.json` (~407 tok)
- `.df3bceef3e473c62076ea2ee6ce56a8bdd865119-audit.json` (~401 tok)
- `debug-2026-06-13.log` (~3034 tok)
- `debug-2026-06-17.log` (~6580 tok)
- `error-2026-06-13.log` (~44538 tok)
- `error-2026-06-16.log` (~29371 tok)
- `error-2026-06-17.log` (~5598 tok)
- `meiliSync-2026-06-12.log` (~2388 tok)
- `meiliSync-2026-06-13.log` (~0 tok)
- `meiliSync-2026-06-15.log` (~8336 tok)
- `meiliSync-2026-06-16.log` (~1368 tok)
- `meiliSync-2026-06-17.log` (~684 tok)

## api/models/

- `index.js` — Declares mongoose (~174 tok)

## api/server/

- `cleanup.js` — WeakMap to hold temporary data associated with requests (~3228 tok)
- `experimental.js` — Allow PORT=0 to be used for automatic free port assignment (~5602 tok)
- `index.js` — Express 5 Compatibility: Make req.query writable for mongoSanitize (~4579 tok)
- `index.metrics.spec.js` — API routes: GET (8 endpoints) (~1411 tok)
- `index.spec.js` — Mocked fs.readFileSync for index.html (~3035 tok)
- `socialLogins.js` — Configures OpenID Connect for the application. (~1207 tok)
- `socialLogins.spec.js` — Declares mockSessionMiddleware (~1396 tok)
- `telemetry.js` — isTruthy: isTelemetryEnabled, enabled, status, status (~281 tok)
- `telemetry.spec.js` — originalEnv: enabled, status (~752 tok)

## api/server/controllers/

- `AuthController.js` — Max age (ms) LibreChat reuses a cached OpenID session token before forcing an IdP refresh. (~3528 tok)
- `AuthController.spec.js` — Asserts the full OpenID refresh grant was triggered using default mock state. (~7781 tok)
- `Balance.js` — Declares balanceController (~212 tok)
- `Balance.spec.js` — Declares balanceController (~598 tok)
- `EndpointController.js` — Declares endpointController (~76 tok)
- `FavoritesController.js` — Declares MAX_FAVORITES (~1181 tok)
- `FavoritesController.spec.js` — Declares makeRes (~3550 tok)
- `mcp.js` — MCP Tools Controller (~4111 tok)
- `ModelController.js` — getModelsConfig: loadModels, modelController (~215 tok)
- `PermissionsController.js` — Declares mongoose (~5344 tok)
- `PluginController.js` — includedTools takes precedence — filteredTools ignored when both are set. (~927 tok)
- `PluginController.spec.js` — Declares mockPlugins (~3899 tok)
- `SkillStatesController.js` — Builds the injected deps for `pruneOrphanSkillStates` from live models. (~964 tok)
- `tools.js` — Tools that are callable directly via `POST /tools/:toolId/call`. (~2689 tok)
- `TwoFactorController.js` — Enable 2FA for the user by generating a new TOTP secret and backup codes. (~1936 tok)
- `UserController.js` — Declares mongoose (~6044 tok)
- `UserController.spec.js` — Declares mongoose (~3769 tok)

## api/server/controllers/__tests__/

- `deleteUser.spec.js` — mockGetUserById: createRes, stubDeletionMocks (~3008 tok)
- `deleteUserMcpServers.spec.js` — Declares mockGetMCPManager (~2934 tok)
- `deleteUserResourceCoverage.spec.js` — Maps each ResourceType to the cleanup function name that must appear in (~602 tok)
- `maybeUninstallOAuthMCP.spec.js` — mockGetTokens: setupOAuthServerFound (~3582 tok)
- `PermissionsController.spec.js` — Declares mongoose (~4022 tok)
- `tools.verifyToolAuth.spec.js` — Phase 8 behavioral pin: `verifyToolAuth(execute_code)` unconditionally (~997 tok)
- `TwoFactorController.spec.js` — mockGetUserById: createRes (~2682 tok)
- `UserController.mcpOAuth.spec.js` — mockUpdateUserPlugins: createResponse, createRequest, setupMCPMocks (~4874 tok)

## api/server/controllers/agents/

- `callbacks.js` — isHostFileAuthoringArtifact: isCodeArtifactToolOutput, checkIfLastAgent, emitEvent + 3 more (~11666 tok)
- `client.js` — The current client class (~16932 tok)
- `client.test.js` — Declares AgentClient (~29664 tok)
- `errors.js` — errorHandler.js (~1416 tok)
- `filterAuthorizedTools.spec.js` — Declares mongoose (~9630 tok)
- `openai.js` — Creates a tool loader function for the agent. (~9468 tok)
- `recordCollectedUsage.spec.js` — Tests for AgentClient.recordCollectedUsage (~3619 tok)
- `request.js` — Resumable Agent Controller - Generation runs independently of HTTP connection. (~11145 tok)
- `responses.js` — Creates a tool loader function for the agent. (~11578 tok)
- `v1.js` — Looks up each referenced agent id in Mongo, splits them into three (~13026 tok)
- `v1.spec.js` — mongoose: expect (~22272 tok)

## api/server/controllers/agents/__tests__/

- `callbacks.spec.js` — Parse the SSE frame `res.write` produces back to a payload object. (~6804 tok)
- `client.memory.spec.js` — Pins the capability-flag derivation that `AgentClient::useMemory` uses when (~876 tok)
- `jobReplacement.spec.js` — Tests for job replacement detection in ResumableAgentController (~2641 tok)
- `modelEndHandler.spec.js` — Declares buildGraph (~1458 tok)
- `openai.spec.js` — Unit tests for OpenAI-compatible API controller (~5422 tok)
- `request.resumeMetadata.spec.js` — Declares mockLogger (~4422 tok)
- `responses.unit.spec.js` — Unit tests for Open Responses API controller (~6136 tok)
- `v1.duplicate-actions.spec.js` — Declares mongoose (~1504 tok)
- `v1.spec.js` — Declares mockAgent (~1529 tok)

## api/server/controllers/assistants/

- `chatV1.js` — Declares validateAuthor (~5781 tok)
- `chatV2.js` — Declares validateAuthor (~4036 tok)
- `errors.js` — errorHandler.js (~1967 tok)
- `helpers.js` — getCurrentVersion: getOpenAIClient, filterAssistants (~3071 tok)
- `v1.js` — Create an assistant. (~3680 tok)
- `v2.js` — Create an assistant. (~2713 tok)

## api/server/controllers/auth/

- `feishu.js` — Declares deps (~205 tok)
- `LoginController.js` — Declares loginController (~277 tok)
- `LogoutController.js` — Parses and validates OPENID_MAX_LOGOUT_URL_LENGTH, returning defaultValue on invalid input (~1712 tok)
- `LogoutController.spec.js` — API routes: GET (2 endpoints) (~5796 tok)
- `oauth.js` — A handler to process OAuth authentication results. (~957 tok)
- `oauth.spec.js` — mockIsEnabled: buildReq, buildRes (~1370 tok)
- `TwoFactorAuthController.js` — Verifies the 2FA code during login using a temporary token. (~593 tok)

## api/server/middleware/

- `abortMiddleware.js` — Spend tokens for all models from collected usage. (~2460 tok)
- `abortMiddleware.spec.js` — Tests for abortMiddleware - spendCollectedUsage function (~2266 tok)
- `abortRun.js` — getLogStores: abortRun (~966 tok)
- `buildEndpointOption.js` — azureAssistants: buildEndpointOption (~1426 tok)
- `buildEndpointOption.spec.js` — Wrap parseCompactConvo: the REAL function runs, but jest can observe (~4023 tok)
- `canAccessSharedLink.js` — Declares mongoose (~67 tok)
- `canDeleteAccount.js` — Checks if the user can delete their account (~458 tok)
- `canDeleteAccount.spec.js` — Declares mongoose (~1553 tok)
- `checkBan.js` — Declares uap (~1313 tok)
- `checkDomainAllowed.js` — Checks the domain's social login is allowed (~348 tok)
- `checkInviteUser.js` — getInvite: checkInviteUser (~235 tok)
- `checkPeoplePickerAccess.js` — Middleware to check if user has permission to access people picker functionality. (~972 tok)
- `checkPeoplePickerAccess.spec.js` — Declares and (~3743 tok)
- `checkSharePublicAccess.js` (~82 tok)
- `checkSharePublicAccess.spec.js` — Declares for (~2778 tok)
- `denyRequest.js` — Denies a request by sending an error message and optionally saves the user's message. (~690 tok)
- `error.js` — Processes an error with provided options, saves the error message and sends a corresponding SSE response (~980 tok)
- `index.js` — Declares validatePasswordReset (~496 tok)
- `logHeaders.js` — Middleware to log Forwarded Headers (~340 tok)
- `moderateText.js` — axios: moderateText (~368 tok)
- `noIndex.js` — Declares noIndex (~72 tok)
- `optionalJwtAuth.js` — Declares cookies (~366 tok)
- `requireJwtAuth.js` — Custom Middleware to handle JWT authentication, with support for OpenID token reuse. (~1792 tok)
- `requireLdapAuth.js` — Declares passport (~171 tok)
- `requireLocalAuth.js` — Declares passport (~207 tok)
- `setHeaders.js` — Declares setHeaders (~89 tok)
- `setTwoFactorTempUser.js` — Declares jwt (~145 tok)
- `uaParser.js` — Middleware to parse User-Agent header and check if it's from a recognized browser. (~324 tok)
- `validateImageRequest.js` — Validates if a string is a valid MongoDB ObjectId (~1651 tok)
- `validateMessageReq.js` — hasTenantMismatch: canReadActiveJobConversation (~649 tok)
- `validateModel.js` — Validates the model of the request. (~595 tok)
- `validatePasswordReset.js` — Declares validatePasswordReset (~122 tok)
- `validateRegistration.js` — Declares validateRegistration (~106 tok)

## api/server/middleware/__tests__/

- `requireJwtAuth.spec.js` — Integration test: verifies that requireJwtAuth chains tenantContextMiddleware (~8340 tok)
- `validateMessageReq.spec.js` — validateMessageReq: createResponse (~2146 tok)
- `validateModel.spec.js` — Declares validateModel (~1693 tok)

## api/server/middleware/accessResources/

- `canAccessAgentFromBody.js` — Resolves custom agent ID (e.g., "agent_abc123") to a MongoDB document. (~1836 tok)
- `canAccessAgentFromBody.spec.js` — Declares mongoose (~4822 tok)
- `canAccessAgentResource.js` — Agent ID resolver function (~575 tok)
- `canAccessAgentResource.spec.js` — Declares mongoose (~3558 tok)
- `canAccessMCPServerResource.js` — MCP Server name resolver function (~610 tok)
- `canAccessMCPServerResource.spec.js` — Declares mongoose (~6183 tok)
- `canAccessPromptGroupResource.js` — PromptGroup ID resolver function (~601 tok)
- `canAccessPromptViaGroup.js` — Prompt to PromptGroup ID resolver function (~573 tok)
- `canAccessResource.js` — Generic base middleware factory that creates middleware to check resource access permissions. (~1721 tok)
- `canAccessSkillResource.js` — Skill-specific middleware factory that checks skill access permissions. (~573 tok)
- `fileAccess.js` — Checks if user has access to a file through agent permissions (~1310 tok)
- `fileAccess.spec.js` — Declares mongoose (~5647 tok)
- `index.js` (~213 tok)

## api/server/middleware/assistants/

- `validate.js` — Checks if the assistant is supported or excluded (~411 tok)
- `validateAuthor.js` — Checks if the assistant is supported or excluded (~559 tok)

## api/server/middleware/config/

- `app.js` — Declares configMiddleware (~240 tok)

## api/server/middleware/limiters/

- `forkLimiters.js` — Declares rateLimit (~742 tok)
- `importLimiters.js` — Declares rateLimit (~784 tok)
- `index.js` — Declares createTTSLimiters (~298 tok)
- `loginLimiter.js` — Declares rateLimit (~289 tok)
- `messageLimiters.js` — Creates either an IP/User message request rate limiter for excessive requests (~628 tok)
- `promptUsageLimiter.js` — Declares rateLimit (~172 tok)
- `registerLimiter.js` — Declares rateLimit (~300 tok)
- `resetPasswordLimiter.js` — Declares rateLimit (~315 tok)
- `sttLimiters.js` — Declares rateLimit (~717 tok)
- `toolCallLimiter.js` — Declares rateLimit (~258 tok)
- `ttsLimiters.js` — Declares rateLimit (~717 tok)
- `twoFactorTempLimiter.js` — Declares jwt (~797 tok)
- `twoFactorTempLimiter.test.js` — API routes: POST (7 endpoints) (~957 tok)
- `uploadLimiters.js` — Declares rateLimit (~853 tok)
- `verifyEmailLimiter.js` — Declares rateLimit (~310 tok)

## api/server/middleware/roles/

- `access.spec.js` — Zustand store (~3461 tok)
- `admin.js` — Declares checkAdmin (~105 tok)
- `capabilities.js` (~128 tok)
- `index.js` — NOTE: hasCapability, requireCapability, hasConfigCapability, and (~178 tok)

## api/server/middleware/spec/

- `validateImages.spec.js` — Declares jwt (~5643 tok)

## api/server/middleware/validate/

- `convoAccess.js` — Helper function to get conversationId from different request body structures. (~816 tok)
- `index.js` — Declares validateConvoAccess (~30 tok)

## api/server/routes/

- `accessPermissions.js` — Generic routes for resource permissions (~1816 tok)
- `accessPermissions.sharePolicy.test.js` — API routes: PUT (8 endpoints) (~3111 tok)
- `accessPermissions.test.js` — Mock the PermissionsController to isolate route testing (~2208 tok)
- `actions.js` — Sets a CSRF cookie binding the action OAuth flow to the current browser session. (~1477 tok)
- `apiKeys.js` — API routes: POST, GET, DELETE (4 endpoints) (~312 tok)
- `auth.2fa-ratelimit.test.js` — API routes: POST (2 endpoints) (~1344 tok)
- `auth.cloudfront.test.js` — API routes: POST (4 endpoints) (~1441 tok)
- `auth.js` — API routes: POST, GET (14 endpoints) (~964 tok)
- `balance.js` — API routes: GET (1 endpoints) (~170 tok)
- `banner.js` — API routes: GET (1 endpoints) (~158 tok)
- `categories.js` — API routes: GET (1 endpoints) (~139 tok)
- `config.js` — Resolve build metadata eagerly at module load so the first `/api/config` (~3272 tok)
- `convos.js` — API routes: GET, DELETE, POST (10 endpoints) (~3242 tok)
- `endpoints.js` — Auth required for role/tenant-scoped endpoint config resolution. (~109 tok)
- `feishu.js` — API routes: GET (2 endpoints) (~123 tok)
- `index.js` — Declares accessPermissions (~573 tok)
- `keys.js` — API routes: PUT, DELETE, GET (4 endpoints) (~186 tok)
- `mcp.js` — Get all MCP tools available to the user (~9288 tok)
- `memories.js` — GET /memories (~2683 tok)
- `messages.js` — Creates a new branch message from a specific agent's content within a parallel response message. (~4294 tok)
- `models.js` — API routes: GET (1 endpoints) (~84 tok)
- `oauth.js` — A single error message is pushed by passport when authentication fails. (~1392 tok)
- `oauth.test.js` — API routes: GET (2 endpoints) (~1806 tok)
- `presets.js` — API routes: GET, POST (3 endpoints) (~414 tok)
- `projects.js` — API routes: GET, POST, PUT, PATCH, DELETE (6 endpoints) (~272 tok)
- `prompts.js` — Route to get single prompt group by its ID (~4661 tok)
- `prompts.test.js` — API routes: GET, POST (6 endpoints) (~10009 tok)
- `roles.js` — Permission configuration mapping (~1768 tok)
- `rum.js` — API routes: POST (2 endpoints) (~224 tok)
- `search.js` — API routes: GET (1 endpoints) (~208 tok)
- `settings.js` — API routes: GET, POST (4 endpoints) (~202 tok)
- `share.js` — Shared messages (~1986 tok)
- `skills.js` — API routes: POST, GET, PATCH, DELETE (8 endpoints) (~3726 tok)
- `skills.tenant.test.js` — API routes: POST (6 endpoints) (~3050 tok)
- `skills.test.js` — API routes: POST (4 endpoints) (~6121 tok)
- `static.js` — Declares express (~112 tok)
- `tags.js` — API routes: GET, POST, PUT, DELETE (5 endpoints) (~1066 tok)
- `user.js` — API routes: GET, POST, DELETE (7 endpoints) (~302 tok)

## api/server/routes/__test-utils__/

- `convos-route-mocks.js` (~743 tok)

## api/server/routes/__tests__/

- `config.rum.spec.js` — API routes: GET (8 endpoints) (~1806 tok)
- `config.spec.js` — API routes: GET (14 endpoints) (~6935 tok)
- `convos-duplicate-ratelimit.spec.js` — API routes: POST (4 endpoints) (~1359 tok)
- `convos-import.spec.js` — Proxy app that mirrors the production multer + error-handling pattern (~891 tok)
- `convos.spec.js` — Mock authenticated user (~6140 tok)
- `grants.spec.js` — Integration test for the admin grants routes. (~1719 tok)
- `keys.spec.js` — API routes: PUT, DELETE, GET (10 endpoints) (~1690 tok)
- `ldap.spec.js` — API routes: GET (4 endpoints) (~504 tok)
- `mcp.spec.js` — Reset registry method implementations every test. `clearAllMocks` resets (~34416 tok)
- `messages-delete.spec.js` — API routes: DELETE, POST, GET (6 endpoints) (~2523 tok)
- `roles.spec.js` — API routes: GET (11 endpoints) (~1441 tok)
- `rum.spec.js` — API routes: POST (2 endpoints) (~560 tok)
- `share.spec.js` — API routes: GET, POST, PATCH (12 endpoints) (~3613 tok)
- `static.spec.js` — API routes: GET (8 endpoints) (~1459 tok)

## api/server/routes/admin/

- `auth.js` — Generates a random hex state string for OAuth flows. (~5932 tok)
- `auth.refresh.test.js` — API routes: POST (3 endpoints) (~2338 tok)
- `config.js` — API routes: GET, PUT, PATCH, POST, DELETE (9 endpoints) (~505 tok)
- `grants.js` — Callers should encodeURIComponent the capability for client compatibility (e.g. manage%3Aconfigs%3Aendpoints). (~447 tok)
- `groups.js` — API routes: GET, POST, PATCH, DELETE (8 endpoints) (~498 tok)
- `roles.js` — API routes: GET, POST, PATCH, DELETE (9 endpoints) (~593 tok)
- `skills.js` — API routes: GET, POST, PUT, DELETE (4 endpoints) (~490 tok)
- `skills.test.js` — API routes: GET, POST, PUT, DELETE (4 endpoints) (~1301 tok)
- `users.js` — API routes: GET, DELETE (3 endpoints) (~319 tok)

## api/server/routes/agents/

- `actions.js` — Retrieves all user's actions (~3055 tok)
- `chat.js` — API routes: POST (2 endpoints) (~589 tok)
- `index.js` — Untenanted jobs (pre-multi-tenancy) remain accessible if the userId check passes. (~3290 tok)
- `middleware.js` — Declares db (~346 tok)
- `openai.js` — OpenAI-compatible API routes for LibreChat agents. (~735 tok)
- `responses.js` — Open Responses API routes for LibreChat agents. (~1020 tok)
- `tools.js` — Get a list of available tools for agents. (~354 tok)
- `v1.js` — Agent actions route. (~1468 tok)

## api/server/routes/agents/__tests__/

- `abort.spec.js` — Tests for the agent abort endpoint (~3194 tok)
- `responses.spec.js` — Open Responses API Integration Tests (~11390 tok)
- `streamTenant.spec.js` — API routes: GET, POST (8 endpoints) (~1765 tok)

## api/server/routes/assistants/

- `actions.js` — Adds or updates actions for a specific assistant. (~2456 tok)
- `chatV1.js` — API routes: POST (2 endpoints) (~263 tok)
- `chatV2.js` — API routes: POST (2 endpoints) (~263 tok)
- `documents.js` — Returns a list of the user's assistant documents (metadata saved to database). (~124 tok)
- `index.js` — Declares express (~160 tok)
- `tools.js` — API routes: GET (1 endpoints) (~64 tok)
- `v1.js` — Assistant actions route. (~756 tok)
- `v2.js` — Assistant actions route. (~763 tok)

## api/server/routes/files/

- `avatar.js` — API routes: POST (1 endpoints) (~503 tok)
- `files.agents.test.js` — Helper to create an Express app with specific user context (~6628 tok)
- `files.js` — Get files specific to an agent (~6515 tok)
- `files.test.js` — API routes: DELETE (5 endpoints) (~7669 tok)
- `images.agents.test.js` — API routes: POST (10 endpoints) (~3321 tok)
- `images.js` — API routes: POST (1 endpoints) (~593 tok)
- `index.js` — Apply rate limiters to all POST routes (excluding /speech which is handled above) (~653 tok)
- `index.tenant.test.js` — API routes: POST (7 endpoints) (~1244 tok)
- `multer.js` — * @param {import('librechat-data-provider').FileConfig | undefined} customFileConfig (~763 tok)
- `multer.spec.js` — fs: require (~5130 tok)
- `preview.spec.js` — Coverage for the new GET /files/:file_id/preview endpoint. (~4091 tok)

## api/server/routes/files/speech/

- `customConfigSpeech.js` — API routes: GET (1 endpoints) (~77 tok)
- `index.js` — Declares express (~170 tok)
- `stt.js` — API routes: POST (1 endpoints) (~59 tok)
- `tts.js` — API routes: POST, GET (3 endpoints) (~455 tok)

## api/server/routes/types/

- `assistants.js` — Enum for the possible tools that can be enabled on an assistant. (~670 tok)

## api/server/services/

- `ActionService.js` — Validates tool name against regex pattern and updates if necessary. (~5568 tok)
- `ActionService.spec.js` — SEP: normalizeToolName, buildToolName (~5754 tok)
- `AssistantService.js` — Sorts, processes, and flattens messages to a single string. (~4411 tok)
- `AuthService.js` — Logout user (~8394 tok)
- `AuthService.spec.js` — Helper to build a mock Express response (~12804 tok)
- `cleanup.js` — Declares cleanup (~114 tok)
- `createRunBody.js` — Obtains the date string in 'YYYY-MM-DD' format. (~700 tok)
- `GraphApiService.js` — Declares client (~6649 tok)
- `GraphApiService.spec.js` — Declares mongoose (~7978 tok)
- `GraphTokenService.js` — Get Microsoft Graph API token using the On-Behalf-Of flow. (~315 tok)
- `initializeMCPs.js` — Initialize MCP servers (~433 tok)
- `initializeMCPs.spec.js` — Tests for initializeMCPs.js (~2861 tok)
- `initializeOAuthReconnectManager.js` — Initialize OAuth reconnect manager (~267 tok)
- `MCP.js` — Resolves config-source MCP servers from admin Config overrides for the current (~10616 tok)
- `MCP.spec.js` — Mock all dependencies - define mocks before imports (~17943 tok)
- `MCPRequestContext.js` — MCP_REQUEST_CONTEXT: createMCPRequestContext, cleanupMCPRequestContext, getMCPRequestContext (~505 tok)
- `OboPolicyService.js` — Checks whether a parsed MCP server config is DB-sourced (user-created) using (~424 tok)
- `OboTokenService.js` — In-flight OBO exchanges keyed by `${openidId}:${scopes}`. (~1822 tok)
- `OboTokenService.spec.js` — Yields long enough for both pending callers to advance past their cache lookup. (~3548 tok)
- `PermissionService.js` — Declares mongoose (~9743 tok)
- `PermissionService.spec.js` — Zustand store (~21878 tok)
- `PluginService.js` — Asynchronously retrieves and decrypts the authentication value for a user's plugin, based on a specified authentication field. (~1357 tok)
- `systemGrant.spec.js` — Declares mongoose (~3778 tok)
- `ToolService.js` — Collapse every `actionDomainSeparator` sequence in the encoded-domain (~17234 tok)
- `twoFactorService.js` — Encodes a Buffer into a Base32 string. (~2340 tok)

## api/server/services/Artifacts/

- `update.js` (~68 tok)
- `update.spec.js` — createArtifactText: test, test, updated, greetPerson (~8706 tok)

## api/server/services/Config/

- `app.js` — loadCustomConfig: invalidateConfigCaches (~630 tok)
- `EndpointService.js` — Declares userProvidedOpenAI (~630 tok)
- `getCachedTools.js` — Cache key generators for different tool access patterns (~1098 tok)
- `getEndpointsConfig.js` — Declares loadDefaultEndpointsConfig (~119 tok)
- `index.js` — Declares appConfig (~196 tok)
- `ldap.js` — Declares getLdapConfig (~158 tok)
- `loadAsyncEndpoints.js` — Check if GOOGLE_KEY is provided at all(including 'user_provided') (~492 tok)
- `loadAsyncEndpoints.spec.js` — mockAccess: mockOptionalModule, mockDependencies, loadModule (~1097 tok)
- `loadConfigModels.js` — Declares db (~116 tok)
- `loadConfigModels.spec.js` — Declares loadConfigModels (~5546 tok)
- `loadCustomConfig.js` — Load custom configuration files and caches the object if the `cache` field at root is true. (~2226 tok)
- `loadCustomConfig.spec.js` — actual: loadCustomParams (~4199 tok)
- `loadDefaultEConfig.js` — Load async endpoints and return a configuration object (~463 tok)
- `loadDefaultEConfig.spec.js` — mockGetEnabledEndpoints: mockOptionalModule, mockDependencies (~635 tok)
- `loadDefaultModels.js` — Loads the default models for the application. (~783 tok)
- `mcp.js` (~108 tok)
- `rum.js` — DEFAULT_RUM_SERVICE_NAME: parseBooleanEnv, parseNumberEnv, parseCsvEnv + 5 more (~1250 tok)

## api/server/services/Config/__tests__/

- `EndpointService.spec.js` — mockDataProvider: loadConfig (~1078 tok)
- `getCachedTools.spec.js` — Declares getLogStores (~1368 tok)
- `invalidateConfigCaches.spec.js` — ── Mocks ────────────────────────────────────────────────────────────── (~1126 tok)

## api/server/services/Endpoints/agents/

- `addedConvo.js` — Process addedConvo for parallel agent execution. (~2347 tok)
- `addedConvo.spec.js` — Phase 8 pins `processAddedConvo` forwarding the run's `codeEnvAvailable` to (~2352 tok)
- `build.js` — Declares db (~366 tok)
- `index.js` — Declares build (~40 tok)
- `initialize.js` — Creates a tool loader function for the agent. (~9674 tok)
- `initialize.spec.js` — Captured by the `getDefaultHandlers` mock so tests can drive the (~8384 tok)
- `skillDeps.js` — Builds the `skillPrimedIdsByName` map threaded through (~3660 tok)
- `skillDeps.spec.js` — Declares mockSaveBuffer (~1029 tok)
- `title.js` — Add title to conversation in a way that avoids memory retention. (~1795 tok)
- `title.test.js` — Backing store so `get` reflects prior `set`/`delete` — addTitle reads the cache (~2770 tok)

## api/server/services/Endpoints/assistants/

- `build.js` — Declares generateArtifactsPrompt (~360 tok)
- `index.js` — Declares addTitle (~60 tok)
- `initalize.js` — Declares OpenAI (~566 tok)
- `title.js` — Generates a conversation title using OpenAI SDK (~887 tok)

## api/server/services/Endpoints/azureAssistants/

- `build.js` — Declares generateArtifactsPrompt (~338 tok)
- `index.js` — Declares buildOptions (~45 tok)
- `initialize.js` — Create an assistant file by attaching a (~1590 tok)

## api/server/services/Files/

- `index.js` (~114 tok)
- `permissions.js` — getAttachedFileIds: getFilesById (~1499 tok)
- `permissions.spec.js` — API routes: GET (10 endpoints) (~3929 tok)
- `process.integration.spec.js` — Integration test for the delete-time path of issue #12776. (~2153 tok)
- `process.js` — Creates a modular file upload wrapper that ensures filename sanitization (~12974 tok)
- `process.spec.js` — Declares actual (~13705 tok)
- `retention.js` — Returns `{ expiredAt }` when the request indicates data retention applies, otherwise `{}`. (~426 tok)
- `strategies.js` — Firebase Storage Strategy Functions (~3155 tok)

## api/server/services/Files/Audio/

- `getCustomConfigSpeech.js` — This function retrieves the speechTab settings from the custom configuration (~712 tok)
- `getVoices.js` — This function retrieves the available voices for the current TTS provider (~497 tok)
- `index.js` — Declares getCustomConfigSpeech (~87 tok)
- `streamAudio.js` — getRandomVoiceId: createChunkProcessor, processChunks, splitTextIntoChunks (~1716 tok)
- `streamAudio.spec.js` — Declares globalCache (~1900 tok)
- `STTService.js` — Maps MIME types to their corresponding file extensions for audio files. (~3635 tok)
- `STTService.spec.js` — Mirrors the format validation logic in azureOpenAIProvider. (~1271 tok)
- `TTSService.js` — Service class for handling Text-to-Speech (TTS) operations. (~4583 tok)

## api/server/services/Files/Azure/

- `crud.js` — Uploads a buffer to Azure Blob Storage. (~2486 tok)
- `images.js` — Uploads an image file to Azure Blob Storage. (~1373 tok)
- `index.js` — Declares crud (~35 tok)

## api/server/services/Files/Citations/

- `index.js` — Process file search results from tool calls (~1619 tok)

## api/server/services/Files/Code/

- `crud.js` — Retrieves a download stream for a specified file. (~3005 tok)
- `crud.spec.js` — Declares http (~4618 tok)
- `index.js` — Declares crud (~21 tok)
- `process.js` — Creates a fallback download URL response when file cannot be processed locally. (~12831 tok)
- `process.spec.js` — Arrow-function indirection (vs. a direct `jest.fn()` reference) so (~24494 tok)

## api/server/services/Files/Code/__tests__/

- `process-traversal.spec.js` — Declares mockSanitizeArtifactPath (~1913 tok)

## api/server/services/Files/Firebase/

- `crud.js` — Deletes a file from Firebase Storage. (~2932 tok)
- `images.js` — Converts an image file to the target format. The function first resizes the image based on the specified (~1477 tok)
- `index.js` — Declares crud (~35 tok)

## api/server/services/Files/Local/

- `crud.js` — Saves a file to a specified output path with a new filename. (~4238 tok)
- `images.js` — Converts an image file to the target format. The function first resizes the image based on the specified (~1837 tok)
- `index.js` — Declares images (~35 tok)

## api/server/services/Files/Local/__tests__/

- `crud-traversal.spec.js` — Declares mockTmpBase (~626 tok)

## api/server/services/Files/OpenAI/

- `crud.js` — Uploads a file that can be used across various OpenAI services. (~805 tok)
- `index.js` — Declares crud (~21 tok)

## api/server/services/Files/images/

- `avatar.js` — Cap response size to bound memory exposure if a malicious or compromised (~1642 tok)
- `avatar.spec.js` — Tests for the SSRF-safe avatar fetcher in `avatar.js`. (~2300 tok)
- `convert.js` — Converts an image file or buffer to target output type with specified resolution. (~878 tok)
- `encode.js` — Converts a readable stream to a base64 encoded string. (~2350 tok)
- `index.js` — Declares avatar (~66 tok)
- `resize.js` — Resizes an image from a given buffer based on the specified resolution. (~1430 tok)

## api/server/services/__tests__/

- `MCP.spec.js` — Declares mockRegistry (~1822 tok)
- `ToolService.spec.js` — mockGetEndpointsConfig: createMockReq, createEndpointsConfig (~18120 tok)

## docs/

- `飞书集成登录.md` — 飞书集成登录流程、SSO token 地址、checkLogin/getLoginUser 接口示例 (~528 tok)

## packages/api/src/auth/

- `feishu.spec.ts` — API routes: GET (7 endpoints) (~7178 tok)
- `feishu.ts` — Exports FEISHU_PROVIDER, FEISHU_STATE_COOKIE, FEISHU_REDIRECT_COOKIE, FEISHU_DEFAULT_SUCCESS_REDIREC (~7578 tok)
