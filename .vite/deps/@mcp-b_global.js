import {
  AjvJsonSchemaValidator,
  CallToolRequestSchema,
  CallToolResultSchema,
  CreateMessageResultSchema,
  CreateMessageResultWithToolsSchema,
  CreateTaskResultSchema,
  ElicitResultSchema,
  EmptyResultSchema,
  ErrorCode,
  GetPromptRequestSchema,
  InitializeRequestSchema,
  InitializedNotificationSchema,
  LATEST_PROTOCOL_VERSION,
  ListPromptsRequestSchema,
  ListResourcesRequestSchema,
  ListRootsResultSchema,
  ListToolsRequestSchema,
  LoggingLevelSchema,
  McpError,
  Protocol,
  ReadResourceRequestSchema,
  SUPPORTED_PROTOCOL_VERSIONS,
  SetLevelRequestSchema,
  ZodNever,
  ZodType,
  anyType,
  assertClientRequestTaskCapability,
  assertToolsCallTaskCapability,
  external_exports2 as external_exports,
  getObjectShape,
  isZ4Schema,
  mergeCapabilities,
  neverType,
  objectType,
  p,
  recordType,
  safeParse,
  u,
  unionType,
  zodToJsonSchema
} from "./chunk-QJK7Q2E4.js";
import "./chunk-G3PMV62Z.js";

// node_modules/.pnpm/@modelcontextprotocol+sdk@1.24.3_zod@3.25.76/node_modules/@modelcontextprotocol/sdk/dist/esm/experimental/tasks/server.js
var ExperimentalServerTasks = class {
  constructor(_server) {
    this._server = _server;
  }
  /**
   * Sends a request and returns an AsyncGenerator that yields response messages.
   * The generator is guaranteed to end with either a 'result' or 'error' message.
   *
   * This method provides streaming access to request processing, allowing you to
   * observe intermediate task status updates for task-augmented requests.
   *
   * @param request - The request to send
   * @param resultSchema - Zod schema for validating the result
   * @param options - Optional request options (timeout, signal, task creation params, etc.)
   * @returns AsyncGenerator that yields ResponseMessage objects
   *
   * @experimental
   */
  requestStream(request, resultSchema, options) {
    return this._server.requestStream(request, resultSchema, options);
  }
  /**
   * Gets the current status of a task.
   *
   * @param taskId - The task identifier
   * @param options - Optional request options
   * @returns The task status
   *
   * @experimental
   */
  async getTask(taskId, options) {
    return this._server.getTask({ taskId }, options);
  }
  /**
   * Retrieves the result of a completed task.
   *
   * @param taskId - The task identifier
   * @param resultSchema - Zod schema for validating the result
   * @param options - Optional request options
   * @returns The task result
   *
   * @experimental
   */
  async getTaskResult(taskId, resultSchema, options) {
    return this._server.getTaskResult({ taskId }, resultSchema, options);
  }
  /**
   * Lists tasks with optional pagination.
   *
   * @param cursor - Optional pagination cursor
   * @param options - Optional request options
   * @returns List of tasks with optional next cursor
   *
   * @experimental
   */
  async listTasks(cursor, options) {
    return this._server.listTasks(cursor ? { cursor } : void 0, options);
  }
  /**
   * Cancels a running task.
   *
   * @param taskId - The task identifier
   * @param options - Optional request options
   *
   * @experimental
   */
  async cancelTask(taskId, options) {
    return this._server.cancelTask({ taskId }, options);
  }
};

// node_modules/.pnpm/@modelcontextprotocol+sdk@1.24.3_zod@3.25.76/node_modules/@modelcontextprotocol/sdk/dist/esm/server/index.js
var Server = class extends Protocol {
  /**
   * Initializes this server with the given name and version information.
   */
  constructor(_serverInfo, options) {
    var _a, _b;
    super(options);
    this._serverInfo = _serverInfo;
    this._loggingLevels = /* @__PURE__ */ new Map();
    this.LOG_LEVEL_SEVERITY = new Map(LoggingLevelSchema.options.map((level, index) => [level, index]));
    this.isMessageIgnored = (level, sessionId) => {
      const currentLevel = this._loggingLevels.get(sessionId);
      return currentLevel ? this.LOG_LEVEL_SEVERITY.get(level) < this.LOG_LEVEL_SEVERITY.get(currentLevel) : false;
    };
    this._capabilities = (_a = options === null || options === void 0 ? void 0 : options.capabilities) !== null && _a !== void 0 ? _a : {};
    this._instructions = options === null || options === void 0 ? void 0 : options.instructions;
    this._jsonSchemaValidator = (_b = options === null || options === void 0 ? void 0 : options.jsonSchemaValidator) !== null && _b !== void 0 ? _b : new AjvJsonSchemaValidator();
    this.setRequestHandler(InitializeRequestSchema, (request) => this._oninitialize(request));
    this.setNotificationHandler(InitializedNotificationSchema, () => {
      var _a2;
      return (_a2 = this.oninitialized) === null || _a2 === void 0 ? void 0 : _a2.call(this);
    });
    if (this._capabilities.logging) {
      this.setRequestHandler(SetLevelRequestSchema, async (request, extra) => {
        var _a2;
        const transportSessionId = extra.sessionId || ((_a2 = extra.requestInfo) === null || _a2 === void 0 ? void 0 : _a2.headers["mcp-session-id"]) || void 0;
        const { level } = request.params;
        const parseResult = LoggingLevelSchema.safeParse(level);
        if (parseResult.success) {
          this._loggingLevels.set(transportSessionId, parseResult.data);
        }
        return {};
      });
    }
  }
  /**
   * Access experimental features.
   *
   * WARNING: These APIs are experimental and may change without notice.
   *
   * @experimental
   */
  get experimental() {
    if (!this._experimental) {
      this._experimental = {
        tasks: new ExperimentalServerTasks(this)
      };
    }
    return this._experimental;
  }
  /**
   * Registers new capabilities. This can only be called before connecting to a transport.
   *
   * The new capabilities will be merged with any existing capabilities previously given (e.g., at initialization).
   */
  registerCapabilities(capabilities) {
    if (this.transport) {
      throw new Error("Cannot register capabilities after connecting to transport");
    }
    this._capabilities = mergeCapabilities(this._capabilities, capabilities);
  }
  /**
   * Override request handler registration to enforce server-side validation for tools/call.
   */
  setRequestHandler(requestSchema, handler) {
    var _a, _b, _c;
    const shape = getObjectShape(requestSchema);
    const methodSchema = shape === null || shape === void 0 ? void 0 : shape.method;
    if (!methodSchema) {
      throw new Error("Schema is missing a method literal");
    }
    let methodValue;
    if (isZ4Schema(methodSchema)) {
      const v4Schema = methodSchema;
      const v4Def = (_a = v4Schema._zod) === null || _a === void 0 ? void 0 : _a.def;
      methodValue = (_b = v4Def === null || v4Def === void 0 ? void 0 : v4Def.value) !== null && _b !== void 0 ? _b : v4Schema.value;
    } else {
      const v3Schema = methodSchema;
      const legacyDef = v3Schema._def;
      methodValue = (_c = legacyDef === null || legacyDef === void 0 ? void 0 : legacyDef.value) !== null && _c !== void 0 ? _c : v3Schema.value;
    }
    if (typeof methodValue !== "string") {
      throw new Error("Schema method literal must be a string");
    }
    const method = methodValue;
    if (method === "tools/call") {
      const wrappedHandler = async (request, extra) => {
        const validatedRequest = safeParse(CallToolRequestSchema, request);
        if (!validatedRequest.success) {
          const errorMessage = validatedRequest.error instanceof Error ? validatedRequest.error.message : String(validatedRequest.error);
          throw new McpError(ErrorCode.InvalidParams, `Invalid tools/call request: ${errorMessage}`);
        }
        const { params } = validatedRequest.data;
        const result = await Promise.resolve(handler(request, extra));
        if (params.task) {
          const taskValidationResult = safeParse(CreateTaskResultSchema, result);
          if (!taskValidationResult.success) {
            const errorMessage = taskValidationResult.error instanceof Error ? taskValidationResult.error.message : String(taskValidationResult.error);
            throw new McpError(ErrorCode.InvalidParams, `Invalid task creation result: ${errorMessage}`);
          }
          return taskValidationResult.data;
        }
        const validationResult = safeParse(CallToolResultSchema, result);
        if (!validationResult.success) {
          const errorMessage = validationResult.error instanceof Error ? validationResult.error.message : String(validationResult.error);
          throw new McpError(ErrorCode.InvalidParams, `Invalid tools/call result: ${errorMessage}`);
        }
        return validationResult.data;
      };
      return super.setRequestHandler(requestSchema, wrappedHandler);
    }
    return super.setRequestHandler(requestSchema, handler);
  }
  assertCapabilityForMethod(method) {
    var _a, _b, _c;
    switch (method) {
      case "sampling/createMessage":
        if (!((_a = this._clientCapabilities) === null || _a === void 0 ? void 0 : _a.sampling)) {
          throw new Error(`Client does not support sampling (required for ${method})`);
        }
        break;
      case "elicitation/create":
        if (!((_b = this._clientCapabilities) === null || _b === void 0 ? void 0 : _b.elicitation)) {
          throw new Error(`Client does not support elicitation (required for ${method})`);
        }
        break;
      case "roots/list":
        if (!((_c = this._clientCapabilities) === null || _c === void 0 ? void 0 : _c.roots)) {
          throw new Error(`Client does not support listing roots (required for ${method})`);
        }
        break;
      case "ping":
        break;
    }
  }
  assertNotificationCapability(method) {
    var _a, _b;
    switch (method) {
      case "notifications/message":
        if (!this._capabilities.logging) {
          throw new Error(`Server does not support logging (required for ${method})`);
        }
        break;
      case "notifications/resources/updated":
      case "notifications/resources/list_changed":
        if (!this._capabilities.resources) {
          throw new Error(`Server does not support notifying about resources (required for ${method})`);
        }
        break;
      case "notifications/tools/list_changed":
        if (!this._capabilities.tools) {
          throw new Error(`Server does not support notifying of tool list changes (required for ${method})`);
        }
        break;
      case "notifications/prompts/list_changed":
        if (!this._capabilities.prompts) {
          throw new Error(`Server does not support notifying of prompt list changes (required for ${method})`);
        }
        break;
      case "notifications/elicitation/complete":
        if (!((_b = (_a = this._clientCapabilities) === null || _a === void 0 ? void 0 : _a.elicitation) === null || _b === void 0 ? void 0 : _b.url)) {
          throw new Error(`Client does not support URL elicitation (required for ${method})`);
        }
        break;
      case "notifications/cancelled":
        break;
      case "notifications/progress":
        break;
    }
  }
  assertRequestHandlerCapability(method) {
    if (!this._capabilities) {
      return;
    }
    switch (method) {
      case "completion/complete":
        if (!this._capabilities.completions) {
          throw new Error(`Server does not support completions (required for ${method})`);
        }
        break;
      case "logging/setLevel":
        if (!this._capabilities.logging) {
          throw new Error(`Server does not support logging (required for ${method})`);
        }
        break;
      case "prompts/get":
      case "prompts/list":
        if (!this._capabilities.prompts) {
          throw new Error(`Server does not support prompts (required for ${method})`);
        }
        break;
      case "resources/list":
      case "resources/templates/list":
      case "resources/read":
        if (!this._capabilities.resources) {
          throw new Error(`Server does not support resources (required for ${method})`);
        }
        break;
      case "tools/call":
      case "tools/list":
        if (!this._capabilities.tools) {
          throw new Error(`Server does not support tools (required for ${method})`);
        }
        break;
      case "tasks/get":
      case "tasks/list":
      case "tasks/result":
      case "tasks/cancel":
        if (!this._capabilities.tasks) {
          throw new Error(`Server does not support tasks capability (required for ${method})`);
        }
        break;
      case "ping":
      case "initialize":
        break;
    }
  }
  assertTaskCapability(method) {
    var _a, _b;
    assertClientRequestTaskCapability((_b = (_a = this._clientCapabilities) === null || _a === void 0 ? void 0 : _a.tasks) === null || _b === void 0 ? void 0 : _b.requests, method, "Client");
  }
  assertTaskHandlerCapability(method) {
    var _a;
    if (!this._capabilities) {
      return;
    }
    assertToolsCallTaskCapability((_a = this._capabilities.tasks) === null || _a === void 0 ? void 0 : _a.requests, method, "Server");
  }
  async _oninitialize(request) {
    const requestedVersion = request.params.protocolVersion;
    this._clientCapabilities = request.params.capabilities;
    this._clientVersion = request.params.clientInfo;
    const protocolVersion = SUPPORTED_PROTOCOL_VERSIONS.includes(requestedVersion) ? requestedVersion : LATEST_PROTOCOL_VERSION;
    return {
      protocolVersion,
      capabilities: this.getCapabilities(),
      serverInfo: this._serverInfo,
      ...this._instructions && { instructions: this._instructions }
    };
  }
  /**
   * After initialization has completed, this will be populated with the client's reported capabilities.
   */
  getClientCapabilities() {
    return this._clientCapabilities;
  }
  /**
   * After initialization has completed, this will be populated with information about the client's name and version.
   */
  getClientVersion() {
    return this._clientVersion;
  }
  getCapabilities() {
    return this._capabilities;
  }
  async ping() {
    return this.request({ method: "ping" }, EmptyResultSchema);
  }
  // Implementation
  async createMessage(params, options) {
    var _a, _b;
    if (params.tools || params.toolChoice) {
      if (!((_b = (_a = this._clientCapabilities) === null || _a === void 0 ? void 0 : _a.sampling) === null || _b === void 0 ? void 0 : _b.tools)) {
        throw new Error("Client does not support sampling tools capability.");
      }
    }
    if (params.messages.length > 0) {
      const lastMessage = params.messages[params.messages.length - 1];
      const lastContent = Array.isArray(lastMessage.content) ? lastMessage.content : [lastMessage.content];
      const hasToolResults = lastContent.some((c) => c.type === "tool_result");
      const previousMessage = params.messages.length > 1 ? params.messages[params.messages.length - 2] : void 0;
      const previousContent = previousMessage ? Array.isArray(previousMessage.content) ? previousMessage.content : [previousMessage.content] : [];
      const hasPreviousToolUse = previousContent.some((c) => c.type === "tool_use");
      if (hasToolResults) {
        if (lastContent.some((c) => c.type !== "tool_result")) {
          throw new Error("The last message must contain only tool_result content if any is present");
        }
        if (!hasPreviousToolUse) {
          throw new Error("tool_result blocks are not matching any tool_use from the previous message");
        }
      }
      if (hasPreviousToolUse) {
        const toolUseIds = new Set(previousContent.filter((c) => c.type === "tool_use").map((c) => c.id));
        const toolResultIds = new Set(lastContent.filter((c) => c.type === "tool_result").map((c) => c.toolUseId));
        if (toolUseIds.size !== toolResultIds.size || ![...toolUseIds].every((id) => toolResultIds.has(id))) {
          throw new Error("ids of tool_result blocks and tool_use blocks from previous message do not match");
        }
      }
    }
    if (params.tools) {
      return this.request({ method: "sampling/createMessage", params }, CreateMessageResultWithToolsSchema, options);
    }
    return this.request({ method: "sampling/createMessage", params }, CreateMessageResultSchema, options);
  }
  /**
   * Creates an elicitation request for the given parameters.
   * For backwards compatibility, `mode` may be omitted for form requests and will default to `'form'`.
   * @param params The parameters for the elicitation request.
   * @param options Optional request options.
   * @returns The result of the elicitation request.
   */
  async elicitInput(params, options) {
    var _a, _b, _c, _d, _e;
    const mode = (_a = params.mode) !== null && _a !== void 0 ? _a : "form";
    switch (mode) {
      case "url": {
        if (!((_c = (_b = this._clientCapabilities) === null || _b === void 0 ? void 0 : _b.elicitation) === null || _c === void 0 ? void 0 : _c.url)) {
          throw new Error("Client does not support url elicitation.");
        }
        const urlParams = params;
        return this.request({ method: "elicitation/create", params: urlParams }, ElicitResultSchema, options);
      }
      case "form": {
        if (!((_e = (_d = this._clientCapabilities) === null || _d === void 0 ? void 0 : _d.elicitation) === null || _e === void 0 ? void 0 : _e.form)) {
          throw new Error("Client does not support form elicitation.");
        }
        const formParams = params.mode === "form" ? params : { ...params, mode: "form" };
        const result = await this.request({ method: "elicitation/create", params: formParams }, ElicitResultSchema, options);
        if (result.action === "accept" && result.content && formParams.requestedSchema) {
          try {
            const validator = this._jsonSchemaValidator.getValidator(formParams.requestedSchema);
            const validationResult = validator(result.content);
            if (!validationResult.valid) {
              throw new McpError(ErrorCode.InvalidParams, `Elicitation response content does not match requested schema: ${validationResult.errorMessage}`);
            }
          } catch (error) {
            if (error instanceof McpError) {
              throw error;
            }
            throw new McpError(ErrorCode.InternalError, `Error validating elicitation response: ${error instanceof Error ? error.message : String(error)}`);
          }
        }
        return result;
      }
    }
  }
  /**
   * Creates a reusable callback that, when invoked, will send a `notifications/elicitation/complete`
   * notification for the specified elicitation ID.
   *
   * @param elicitationId The ID of the elicitation to mark as complete.
   * @param options Optional notification options. Useful when the completion notification should be related to a prior request.
   * @returns A function that emits the completion notification when awaited.
   */
  createElicitationCompletionNotifier(elicitationId, options) {
    var _a, _b;
    if (!((_b = (_a = this._clientCapabilities) === null || _a === void 0 ? void 0 : _a.elicitation) === null || _b === void 0 ? void 0 : _b.url)) {
      throw new Error("Client does not support URL elicitation (required for notifications/elicitation/complete)");
    }
    return () => this.notification({
      method: "notifications/elicitation/complete",
      params: {
        elicitationId
      }
    }, options);
  }
  async listRoots(params, options) {
    return this.request({ method: "roots/list", params }, ListRootsResultSchema, options);
  }
  /**
   * Sends a logging message to the client, if connected.
   * Note: You only need to send the parameters object, not the entire JSON RPC message
   * @see LoggingMessageNotification
   * @param params
   * @param sessionId optional for stateless and backward compatibility
   */
  async sendLoggingMessage(params, sessionId) {
    if (this._capabilities.logging) {
      if (!this.isMessageIgnored(params.level, sessionId)) {
        return this.notification({ method: "notifications/message", params });
      }
    }
  }
  async sendResourceUpdated(params) {
    return this.notification({
      method: "notifications/resources/updated",
      params
    });
  }
  async sendResourceListChanged() {
    return this.notification({
      method: "notifications/resources/list_changed"
    });
  }
  async sendToolListChanged() {
    return this.notification({ method: "notifications/tools/list_changed" });
  }
  async sendPromptListChanged() {
    return this.notification({ method: "notifications/prompts/list_changed" });
  }
};

// node_modules/.pnpm/@modelcontextprotocol+sdk@1.24.3_zod@3.25.76/node_modules/@modelcontextprotocol/sdk/dist/esm/server/completable.js
var COMPLETABLE_SYMBOL = Symbol.for("mcp.completable");
var McpZodTypeKind;
(function(McpZodTypeKind2) {
  McpZodTypeKind2["Completable"] = "McpCompletable";
})(McpZodTypeKind || (McpZodTypeKind = {}));

// node_modules/.pnpm/@composio+json-schema-to-zod@0.1.19_zod@3.25.76/node_modules/@composio/json-schema-to-zod/dist/index.js
var half = (arr) => {
  return [arr.slice(0, arr.length / 2), arr.slice(arr.length / 2)];
};
var originalIndex = Symbol("Original index");
var ensureOriginalIndex = (arr) => {
  const newArr = [];
  for (let i = 0; i < arr.length; i++) {
    const item = arr[i];
    if (typeof item === "boolean") {
      newArr.push(item ? { [originalIndex]: i } : { [originalIndex]: i, not: {} });
    } else if (originalIndex in item) {
      return arr;
    } else {
      newArr.push({ ...item, [originalIndex]: i });
    }
  }
  return newArr;
};
function parseAllOf(jsonSchema, refs) {
  if (jsonSchema.allOf.length === 0) {
    return external_exports.never();
  }
  if (jsonSchema.allOf.length === 1) {
    const item = jsonSchema.allOf[0];
    return parseSchema(item, {
      ...refs,
      path: [...refs.path, "allOf", item[originalIndex]]
    });
  }
  const [left, right] = half(ensureOriginalIndex(jsonSchema.allOf));
  return external_exports.intersection(parseAllOf({ allOf: left }, refs), parseAllOf({ allOf: right }, refs));
}
var parseAnyOf = (jsonSchema, refs) => {
  return jsonSchema.anyOf.length ? jsonSchema.anyOf.length === 1 ? parseSchema(jsonSchema.anyOf[0], {
    ...refs,
    path: [...refs.path, "anyOf", 0]
  }) : external_exports.union(
    jsonSchema.anyOf.map(
      (schema, i) => parseSchema(schema, { ...refs, path: [...refs.path, "anyOf", i] })
    )
  ) : external_exports.any();
};
function extendSchemaWithMessage(zodSchema, jsonSchema, key, extend) {
  const value = jsonSchema[key];
  if (value !== void 0) {
    const errorMessage = jsonSchema.errorMessage?.[key];
    return extend(zodSchema, value, errorMessage);
  }
  return zodSchema;
}
var its = {
  an: {
    object: (x) => x.type === "object" || !x.type && (x.properties !== void 0 || x.additionalProperties !== void 0 || x.patternProperties !== void 0),
    array: (x) => x.type === "array",
    anyOf: (x) => x.anyOf !== void 0,
    allOf: (x) => x.allOf !== void 0,
    enum: (x) => x.enum !== void 0
  },
  a: {
    nullable: (x) => x.nullable === true,
    multipleType: (x) => Array.isArray(x.type),
    not: (x) => x.not !== void 0,
    const: (x) => x.const !== void 0,
    primitive: (x, p2) => x.type === p2,
    conditional: (x) => Boolean("if" in x && x.if && "then" in x && "else" in x && x.then && x.else),
    oneOf: (x) => x.oneOf !== void 0
  }
};
var parseArray = (jsonSchema, refs) => {
  if (its.an.anyOf(jsonSchema)) {
    const types = /* @__PURE__ */ new Set();
    const itemsSchemas = [];
    jsonSchema.anyOf.forEach((option) => {
      if (typeof option === "object" && option.type) {
        types.add(typeof option.type === "string" ? option.type : option.type[0]);
      }
      if (typeof option === "object" && option.items) {
        const optionItems = option.items;
        if (!Array.isArray(optionItems) && typeof optionItems === "object") {
          itemsSchemas.push(optionItems);
        }
      }
    });
    let finalItems;
    if (itemsSchemas.length === 1) {
      finalItems = itemsSchemas[0];
    } else if (itemsSchemas.length > 1) {
      finalItems = { anyOf: itemsSchemas };
    }
    const newSchema = {
      ...types.size > 0 ? { type: Array.from(types) } : { type: "array" },
      ...finalItems && { items: finalItems }
    };
    const metadataFields = ["default", "description", "examples", "title"];
    metadataFields.forEach((field) => {
      const value = jsonSchema[field];
      if (value !== void 0) {
        newSchema[field] = value;
      }
    });
    return parseSchema(newSchema, refs);
  }
  if (Array.isArray(jsonSchema.items)) {
    return external_exports.tuple(
      jsonSchema.items.map(
        (v, i) => parseSchema(v, { ...refs, path: [...refs.path, "items", i] })
      )
    );
  }
  let zodSchema = !jsonSchema.items ? external_exports.array(external_exports.any()) : external_exports.array(parseSchema(jsonSchema.items, { ...refs, path: [...refs.path, "items"] }));
  zodSchema = extendSchemaWithMessage(
    zodSchema,
    jsonSchema,
    "minItems",
    (zs, minItems, errorMessage) => zs.min(minItems, errorMessage)
  );
  zodSchema = extendSchemaWithMessage(
    zodSchema,
    jsonSchema,
    "maxItems",
    (zs, maxItems, errorMessage) => zs.max(maxItems, errorMessage)
  );
  if (typeof jsonSchema.min === "number" && typeof jsonSchema.minItems !== "number") {
    zodSchema = extendSchemaWithMessage(
      zodSchema,
      { ...jsonSchema, minItems: jsonSchema.min },
      "minItems",
      (zs, minItems, errorMessage) => zs.min(minItems, errorMessage)
    );
  }
  if (typeof jsonSchema.max === "number" && typeof jsonSchema.maxItems !== "number") {
    zodSchema = extendSchemaWithMessage(
      zodSchema,
      { ...jsonSchema, maxItems: jsonSchema.max },
      "maxItems",
      (zs, maxItems, errorMessage) => zs.max(maxItems, errorMessage)
    );
  }
  return zodSchema;
};
var parseBoolean = (_jsonSchema) => {
  return external_exports.boolean();
};
var parseConst = (jsonSchema) => {
  return external_exports.literal(jsonSchema.const);
};
var parseDefault = (_jsonSchema) => {
  return external_exports.any();
};
var parseEnum = (jsonSchema) => {
  if (jsonSchema.enum.length === 0) {
    return external_exports.never();
  }
  if (jsonSchema.enum.length === 1) {
    return external_exports.literal(jsonSchema.enum[0]);
  }
  if (jsonSchema.enum.every((x) => typeof x === "string")) {
    return external_exports.enum(jsonSchema.enum);
  }
  return external_exports.union(
    jsonSchema.enum.map((x) => external_exports.literal(x))
  );
};
var parseIfThenElse = (jsonSchema, refs) => {
  const $if = parseSchema(jsonSchema.if, { ...refs, path: [...refs.path, "if"] });
  const $then = parseSchema(jsonSchema.then, {
    ...refs,
    path: [...refs.path, "then"]
  });
  const $else = parseSchema(jsonSchema.else, {
    ...refs,
    path: [...refs.path, "else"]
  });
  return external_exports.union([$then, $else]).superRefine((value, ctx) => {
    const result = $if.safeParse(value).success ? $then.safeParse(value) : $else.safeParse(value);
    if (!result.success) {
      result.error.errors.forEach((error) => ctx.addIssue(error));
    }
  });
};
var parseMultipleType = (jsonSchema, refs) => {
  return external_exports.union(
    jsonSchema.type.map((type) => parseSchema({ ...jsonSchema, type }, refs))
  );
};
var parseNot = (jsonSchema, refs) => {
  return external_exports.any().refine(
    (value) => !parseSchema(jsonSchema.not, {
      ...refs,
      path: [...refs.path, "not"]
    }).safeParse(value).success,
    "Invalid input: Should NOT be valid against schema"
  );
};
var parseNull = (_jsonSchema) => {
  return external_exports.null();
};
var omit = (obj, ...keys) => Object.keys(obj).reduce((acc, key) => {
  if (!keys.includes(key)) {
    acc[key] = obj[key];
  }
  return acc;
}, {});
var parseNullable = (jsonSchema, refs) => {
  const hasNullDefault = jsonSchema.default === null;
  const baseSchema = hasNullDefault ? omit(omit(jsonSchema, "nullable"), "default") : omit(jsonSchema, "nullable");
  const zodSchema = parseSchema(baseSchema, refs, true).nullable();
  return hasNullDefault ? zodSchema.default(null) : zodSchema;
};
var parseNumber = (jsonSchema) => {
  let zodSchema = external_exports.number();
  let isInteger = false;
  if (jsonSchema.type === "integer") {
    isInteger = true;
    zodSchema = extendSchemaWithMessage(
      zodSchema,
      jsonSchema,
      "type",
      (zs, _, errorMsg) => zs.int(errorMsg)
    );
  } else if (jsonSchema.format === "int64") {
    isInteger = true;
    zodSchema = extendSchemaWithMessage(
      zodSchema,
      jsonSchema,
      "format",
      (zs, _, errorMsg) => zs.int(errorMsg)
    );
  }
  zodSchema = extendSchemaWithMessage(
    zodSchema,
    jsonSchema,
    "multipleOf",
    (zs, multipleOf, errorMsg) => {
      if (multipleOf === 1) {
        if (isInteger) return zs;
        return zs.int(errorMsg);
      }
      return zs.multipleOf(multipleOf, errorMsg);
    }
  );
  if (typeof jsonSchema.minimum === "number") {
    if (jsonSchema.exclusiveMinimum === true) {
      zodSchema = extendSchemaWithMessage(
        zodSchema,
        jsonSchema,
        "minimum",
        (zs, minimum, errorMsg) => zs.gt(minimum, errorMsg)
      );
    } else {
      zodSchema = extendSchemaWithMessage(
        zodSchema,
        jsonSchema,
        "minimum",
        (zs, minimum, errorMsg) => zs.gte(minimum, errorMsg)
      );
    }
  } else if (typeof jsonSchema.exclusiveMinimum === "number") {
    zodSchema = extendSchemaWithMessage(
      zodSchema,
      jsonSchema,
      "exclusiveMinimum",
      (zs, exclusiveMinimum, errorMsg) => zs.gt(exclusiveMinimum, errorMsg)
    );
  }
  if (typeof jsonSchema.maximum === "number") {
    if (jsonSchema.exclusiveMaximum === true) {
      zodSchema = extendSchemaWithMessage(
        zodSchema,
        jsonSchema,
        "maximum",
        (zs, maximum, errorMsg) => zs.lt(maximum, errorMsg)
      );
    } else {
      zodSchema = extendSchemaWithMessage(
        zodSchema,
        jsonSchema,
        "maximum",
        (zs, maximum, errorMsg) => zs.lte(maximum, errorMsg)
      );
    }
  } else if (typeof jsonSchema.exclusiveMaximum === "number") {
    zodSchema = extendSchemaWithMessage(
      zodSchema,
      jsonSchema,
      "exclusiveMaximum",
      (zs, exclusiveMaximum, errorMsg) => zs.lt(exclusiveMaximum, errorMsg)
    );
  }
  if (typeof jsonSchema.min === "number" && typeof jsonSchema.minimum !== "number") {
    zodSchema = extendSchemaWithMessage(
      zodSchema,
      { ...jsonSchema, minimum: jsonSchema.min },
      "minimum",
      (zs, minimum, errorMsg) => zs.gte(minimum, errorMsg)
    );
  }
  if (typeof jsonSchema.max === "number" && typeof jsonSchema.maximum !== "number") {
    zodSchema = extendSchemaWithMessage(
      zodSchema,
      { ...jsonSchema, maximum: jsonSchema.max },
      "maximum",
      (zs, maximum, errorMsg) => zs.lte(maximum, errorMsg)
    );
  }
  return zodSchema;
};
var parseOneOf = (jsonSchema, refs) => {
  if (!jsonSchema.oneOf.length) {
    return external_exports.any();
  }
  if (jsonSchema.oneOf.length === 1) {
    return parseSchema(jsonSchema.oneOf[0], {
      ...refs,
      path: [...refs.path, "oneOf", 0]
    });
  }
  return external_exports.any().superRefine((x, ctx) => {
    const schemas = jsonSchema.oneOf.map(
      (schema, i) => parseSchema(schema, {
        ...refs,
        path: [...refs.path, "oneOf", i]
      })
    );
    const unionErrors = schemas.reduce(
      (errors, schema) => ((result) => result.error ? [...errors, result.error] : errors)(schema.safeParse(x)),
      []
    );
    if (schemas.length - unionErrors.length !== 1) {
      ctx.addIssue({
        path: ctx.path,
        code: "invalid_union",
        unionErrors,
        message: "Invalid input: Should pass single schema"
      });
    }
  });
};
function parseObjectProperties(objectSchema, refs) {
  if (!objectSchema.properties) {
    return objectType({});
  }
  const propertyKeys = Object.keys(objectSchema.properties);
  if (propertyKeys.length === 0) {
    return objectType({});
  }
  const properties = {};
  for (const key of propertyKeys) {
    const propJsonSchema = objectSchema.properties[key];
    const propZodSchema = parseSchema(propJsonSchema, {
      ...refs,
      path: [...refs.path, "properties", key]
    });
    const required = Array.isArray(objectSchema.required) ? objectSchema.required.includes(key) : false;
    if (!required && propJsonSchema && typeof propJsonSchema === "object" && "default" in propJsonSchema) {
      if (propJsonSchema.default === null) {
        const hasAnyOfWithNull = propJsonSchema.anyOf && Array.isArray(propJsonSchema.anyOf) && propJsonSchema.anyOf.some(
          (schema) => typeof schema === "object" && schema !== null && schema.type === "null"
        );
        const hasOneOfWithNull = propJsonSchema.oneOf && Array.isArray(propJsonSchema.oneOf) && propJsonSchema.oneOf.some(
          (schema) => typeof schema === "object" && schema !== null && schema.type === "null"
        );
        const isNullable = "nullable" in propJsonSchema && propJsonSchema.nullable === true;
        if (hasAnyOfWithNull || hasOneOfWithNull || isNullable) {
          properties[key] = propZodSchema.optional().default(null);
        } else {
          properties[key] = propZodSchema.nullable().optional().default(null);
        }
      } else {
        properties[key] = propZodSchema.optional().default(propJsonSchema.default);
      }
    } else {
      properties[key] = required ? propZodSchema : propZodSchema.optional();
    }
  }
  return objectType(properties);
}
function parseObject(objectSchema, refs) {
  const hasPatternProperties = Object.keys(objectSchema.patternProperties ?? {}).length > 0;
  const normalizedSchema = objectSchema.type === "object" ? objectSchema : { ...objectSchema, type: "object" };
  const propertiesSchema = parseObjectProperties(normalizedSchema, refs);
  let zodSchema = propertiesSchema;
  const additionalProperties = normalizedSchema.additionalProperties !== void 0 ? parseSchema(normalizedSchema.additionalProperties, {
    ...refs,
    path: [...refs.path, "additionalProperties"]
  }) : void 0;
  const isAdditionalPropertiesTrue = normalizedSchema.additionalProperties === true;
  if (normalizedSchema.patternProperties) {
    const parsedPatternProperties = Object.fromEntries(
      Object.entries(normalizedSchema.patternProperties).map(([key, value]) => {
        return [
          key,
          parseSchema(value, {
            ...refs,
            path: [...refs.path, "patternProperties", key]
          })
        ];
      })
    );
    const patternPropertyValues = Object.values(parsedPatternProperties);
    if (propertiesSchema) {
      if (additionalProperties) {
        zodSchema = propertiesSchema.catchall(
          unionType([...patternPropertyValues, additionalProperties])
        );
      } else if (Object.keys(parsedPatternProperties).length > 1) {
        zodSchema = propertiesSchema.catchall(
          unionType(patternPropertyValues)
        );
      } else {
        zodSchema = propertiesSchema.catchall(patternPropertyValues[0]);
      }
    } else {
      if (additionalProperties) {
        zodSchema = recordType(
          unionType([...patternPropertyValues, additionalProperties])
        );
      } else if (patternPropertyValues.length > 1) {
        zodSchema = recordType(unionType(patternPropertyValues));
      } else {
        zodSchema = recordType(patternPropertyValues[0]);
      }
    }
    const objectPropertyKeys = new Set(Object.keys(normalizedSchema.properties ?? {}));
    zodSchema = zodSchema.superRefine((value, ctx) => {
      for (const key in value) {
        let wasMatched = objectPropertyKeys.has(key);
        for (const patternPropertyKey in normalizedSchema.patternProperties) {
          const regex = new RegExp(patternPropertyKey);
          if (key.match(regex)) {
            wasMatched = true;
            const result = parsedPatternProperties[patternPropertyKey].safeParse(value[key]);
            if (!result.success) {
              ctx.addIssue({
                path: [...ctx.path, key],
                code: "custom",
                message: `Invalid input: Key matching regex /${key}/ must match schema`,
                params: {
                  issues: result.error.issues
                }
              });
            }
          }
        }
        if (!wasMatched && additionalProperties) {
          const result = additionalProperties.safeParse(value[key]);
          if (!result.success) {
            ctx.addIssue({
              path: [...ctx.path, key],
              code: "custom",
              message: "Invalid input: must match catchall schema",
              params: {
                issues: result.error.issues
              }
            });
          }
        }
      }
    });
  }
  let output;
  if (propertiesSchema) {
    if (hasPatternProperties) {
      output = zodSchema;
    } else if (additionalProperties) {
      if (additionalProperties instanceof ZodNever) {
        output = propertiesSchema.strict();
      } else if (isAdditionalPropertiesTrue) {
        output = propertiesSchema.passthrough();
      } else {
        output = propertiesSchema.catchall(additionalProperties);
      }
    } else {
      output = propertiesSchema.strict();
    }
  } else {
    if (hasPatternProperties) {
      output = zodSchema;
    } else if (additionalProperties) {
      if (additionalProperties instanceof ZodNever) {
        output = objectType({}).strict();
      } else if (isAdditionalPropertiesTrue) {
        output = objectType({}).passthrough();
      } else {
        output = recordType(additionalProperties);
      }
    } else {
      output = objectType({}).passthrough();
    }
  }
  if (its.an.anyOf(objectSchema)) {
    output = output.and(
      parseAnyOf(
        {
          ...objectSchema,
          anyOf: objectSchema.anyOf.map(
            (x) => typeof x === "object" && !x.type && (x.properties ?? x.additionalProperties ?? x.patternProperties) ? { ...x, type: "object" } : x
          )
        },
        refs
      )
    );
  }
  if (its.a.oneOf(objectSchema)) {
    output = output.and(
      parseOneOf(
        {
          ...objectSchema,
          oneOf: objectSchema.oneOf.map(
            (x) => typeof x === "object" && !x.type && (x.properties ?? x.additionalProperties ?? x.patternProperties) ? { ...x, type: "object" } : x
          )
        },
        refs
      )
    );
  }
  if (its.an.allOf(objectSchema)) {
    output = output.and(
      parseAllOf(
        {
          ...objectSchema,
          allOf: objectSchema.allOf.map(
            (x) => typeof x === "object" && !x.type && (x.properties ?? x.additionalProperties ?? x.patternProperties) ? { ...x, type: "object" } : x
          )
        },
        refs
      )
    );
  }
  return output;
}
var parseString = (jsonSchema) => {
  let zodSchema = external_exports.string();
  zodSchema = extendSchemaWithMessage(zodSchema, jsonSchema, "format", (zs, format, errorMsg) => {
    switch (format) {
      case "email":
        return zs.email(errorMsg);
      case "ip":
        return zs.ip(errorMsg);
      case "ipv4":
        return zs.ip({ version: "v4", message: errorMsg });
      case "ipv6":
        return zs.ip({ version: "v6", message: errorMsg });
      case "uri":
        return zs.url(errorMsg);
      case "uuid":
        return zs.uuid(errorMsg);
      case "date-time":
        return zs.datetime({ offset: true, message: errorMsg });
      case "time":
        return zs.time(errorMsg);
      case "date":
        return zs.date(errorMsg);
      case "binary":
        return zs.base64(errorMsg);
      case "duration":
        return zs.duration(errorMsg);
      default:
        return zs;
    }
  });
  zodSchema = extendSchemaWithMessage(
    zodSchema,
    jsonSchema,
    "contentEncoding",
    (zs, _, errorMsg) => zs.base64(errorMsg)
  );
  zodSchema = extendSchemaWithMessage(
    zodSchema,
    jsonSchema,
    "pattern",
    (zs, pattern, errorMsg) => zs.regex(new RegExp(pattern), errorMsg)
  );
  zodSchema = extendSchemaWithMessage(
    zodSchema,
    jsonSchema,
    "minLength",
    (zs, minLength, errorMsg) => zs.min(minLength, errorMsg)
  );
  zodSchema = extendSchemaWithMessage(
    zodSchema,
    jsonSchema,
    "maxLength",
    (zs, maxLength, errorMsg) => zs.max(maxLength, errorMsg)
  );
  if (typeof jsonSchema.min === "number" && typeof jsonSchema.minLength !== "number") {
    zodSchema = extendSchemaWithMessage(
      zodSchema,
      { ...jsonSchema, minLength: jsonSchema.min },
      "minLength",
      (zs, minLength, errorMsg) => zs.min(minLength, errorMsg)
    );
  }
  if (typeof jsonSchema.max === "number" && typeof jsonSchema.maxLength !== "number") {
    zodSchema = extendSchemaWithMessage(
      zodSchema,
      { ...jsonSchema, maxLength: jsonSchema.max },
      "maxLength",
      (zs, maxLength, errorMsg) => zs.max(maxLength, errorMsg)
    );
  }
  return zodSchema;
};
var addDescribes = (jsonSchema, zodSchema) => {
  let description = "";
  if (jsonSchema.description) {
    description = jsonSchema.description;
  } else if (jsonSchema.title) {
    description = jsonSchema.title;
  }
  if (jsonSchema.example !== void 0) {
    const exampleText = `Example: ${JSON.stringify(jsonSchema.example)}`;
    description = description ? `${description}
${exampleText}` : exampleText;
  } else if (jsonSchema.examples !== void 0 && Array.isArray(jsonSchema.examples)) {
    const examples = jsonSchema.examples;
    if (examples && examples.length && examples.length > 0) {
      const exampleText = examples.length === 1 ? `Example: ${JSON.stringify(examples[0])}` : `Examples:
${examples.map((ex) => `  ${JSON.stringify(ex)}`).join("\n")}`;
      description = description ? `${description}
${exampleText}` : exampleText;
    }
  }
  if (description) {
    zodSchema = zodSchema.describe(description);
  }
  return zodSchema;
};
var addDefaults = (jsonSchema, zodSchema, refs) => {
  if (jsonSchema.default !== void 0) {
    if (jsonSchema.default === null) {
      const inAnyOfOrOneOf = refs?.path.some((segment) => segment === "anyOf" || segment === "oneOf");
      if (inAnyOfOrOneOf && jsonSchema.type && jsonSchema.type !== "null" && // @ts-ignore: `nullable` is not publicly available in Zod 4
      !jsonSchema.nullable) {
        return zodSchema;
      }
    }
    zodSchema = zodSchema.default(jsonSchema.default);
  }
  return zodSchema;
};
var addAnnotations = (jsonSchema, zodSchema) => {
  if (jsonSchema.readOnly) {
    zodSchema = zodSchema.readonly();
  }
  return zodSchema;
};
var selectParser = (schema, refs) => {
  if (its.a.nullable(schema)) {
    return parseNullable(schema, refs);
  } else if (its.an.object(schema)) {
    return parseObject(schema, refs);
  } else if (its.an.array(schema)) {
    return parseArray(schema, refs);
  } else if (its.an.anyOf(schema)) {
    return parseAnyOf(schema, refs);
  } else if (its.an.allOf(schema)) {
    return parseAllOf(schema, refs);
  } else if (its.a.oneOf(schema)) {
    return parseOneOf(schema, refs);
  } else if (its.a.not(schema)) {
    return parseNot(schema, refs);
  } else if (its.an.enum(schema)) {
    return parseEnum(schema);
  } else if (its.a.const(schema)) {
    return parseConst(schema);
  } else if (its.a.multipleType(schema)) {
    return parseMultipleType(schema, refs);
  } else if (its.a.primitive(schema, "string")) {
    return parseString(schema);
  } else if (its.a.primitive(schema, "number") || its.a.primitive(schema, "integer")) {
    return parseNumber(schema);
  } else if (its.a.primitive(schema, "boolean")) {
    return parseBoolean(schema);
  } else if (its.a.primitive(schema, "null")) {
    return parseNull(schema);
  } else if (its.a.conditional(schema)) {
    return parseIfThenElse(schema, refs);
  } else {
    return parseDefault(schema);
  }
};
var parseSchema = (jsonSchema, refs = { seen: /* @__PURE__ */ new Map(), path: [] }, blockMeta) => {
  if (typeof jsonSchema !== "object") return jsonSchema ? anyType() : neverType();
  if (refs.parserOverride) {
    const custom = refs.parserOverride(jsonSchema, refs);
    if (custom instanceof ZodType) {
      return custom;
    }
  }
  let seen = refs.seen.get(jsonSchema);
  if (seen) {
    if (seen.r !== void 0) {
      return seen.r;
    }
    if (refs.depth === void 0 || seen.n >= refs.depth) {
      return anyType();
    }
    seen.n += 1;
  } else {
    seen = { r: void 0, n: 0 };
    refs.seen.set(jsonSchema, seen);
  }
  let parsedZodSchema = selectParser(jsonSchema, refs);
  if (!blockMeta) {
    if (!refs.withoutDescribes) {
      parsedZodSchema = addDescribes(jsonSchema, parsedZodSchema);
    }
    if (!refs.withoutDefaults) {
      parsedZodSchema = addDefaults(jsonSchema, parsedZodSchema, refs);
    }
    parsedZodSchema = addAnnotations(jsonSchema, parsedZodSchema);
  }
  seen.r = parsedZodSchema;
  return parsedZodSchema;
};
var jsonSchemaToZod = (schema, options = {}) => {
  return parseSchema(schema, {
    path: [],
    seen: /* @__PURE__ */ new Map(),
    ...options
  });
};

// node_modules/.pnpm/@mcp-b+global@1.2.1_@modelcontextprotocol+sdk@1.24.3_zod@4.1.13_/node_modules/@mcp-b/global/dist/index.js
function isZodSchema(schema) {
  if (typeof schema !== "object" || schema === null) return false;
  if ("type" in schema && typeof schema.type === "string") return false;
  const values = Object.values(schema);
  if (values.length === 0) return false;
  return values.some((val) => val instanceof external_exports.ZodType);
}
function jsonSchemaToZod$1(jsonSchema) {
  try {
    return jsonSchemaToZod(jsonSchema);
  } catch (error) {
    console.warn("[Web Model Context] Failed to convert JSON Schema to Zod:", error);
    return external_exports.object({}).passthrough();
  }
}
function zodToJsonSchema2(schema) {
  const { $schema: _, ...rest } = zodToJsonSchema(external_exports.object(schema), {
    $refStrategy: "none",
    target: "jsonSchema7"
  });
  return rest;
}
function normalizeSchema(schema) {
  if (isZodSchema(schema)) return {
    jsonSchema: zodToJsonSchema2(schema),
    zodValidator: external_exports.object(schema)
  };
  const jsonSchema = schema;
  return {
    jsonSchema,
    zodValidator: jsonSchemaToZod$1(jsonSchema)
  };
}
function validateWithZod(data, validator) {
  const result = validator.safeParse(data);
  if (!result.success) return {
    success: false,
    error: `Validation failed:
${result.error.errors.map((err) => `  - ${err.path.join(".") || "root"}: ${err.message}`).join("\n")}`
  };
  return {
    success: true,
    data: result.data
  };
}
function detectNativeAPI() {
  if (typeof window === "undefined" || typeof navigator === "undefined") return {
    hasNativeContext: false,
    hasNativeTesting: false
  };
  const modelContext = navigator.modelContext;
  const modelContextTesting = navigator.modelContextTesting;
  if (!modelContext || !modelContextTesting) return {
    hasNativeContext: false,
    hasNativeTesting: false
  };
  if ((modelContextTesting.constructor?.name || "").includes("WebModelContext")) return {
    hasNativeContext: false,
    hasNativeTesting: false
  };
  return {
    hasNativeContext: true,
    hasNativeTesting: true
  };
}
var NativeModelContextAdapter = class {
  nativeContext;
  nativeTesting;
  bridge;
  syncInProgress = false;
  /**
  * Creates a new NativeModelContextAdapter.
  *
  * @param {MCPBridge} bridge - The MCP bridge instance
  * @param {ModelContext} nativeContext - The native navigator.modelContext
  * @param {ModelContextTesting} nativeTesting - The native navigator.modelContextTesting
  */
  constructor(bridge, nativeContext, nativeTesting) {
    this.bridge = bridge;
    this.nativeContext = nativeContext;
    this.nativeTesting = nativeTesting;
    this.nativeTesting.registerToolsChangedCallback(() => {
      console.log("[Native Adapter] Tool change detected from native API");
      this.syncToolsFromNative();
    });
    this.syncToolsFromNative();
  }
  /**
  * Synchronizes tools from the native API to the MCP bridge.
  * Fetches all tools from navigator.modelContextTesting.listTools()
  * and updates the bridge's tool registry.
  *
  * @private
  */
  syncToolsFromNative() {
    if (this.syncInProgress) return;
    this.syncInProgress = true;
    try {
      const nativeTools = this.nativeTesting.listTools();
      console.log(`[Native Adapter] Syncing ${nativeTools.length} tools from native API`);
      this.bridge.tools.clear();
      for (const toolInfo of nativeTools) try {
        const inputSchema = JSON.parse(toolInfo.inputSchema);
        const validatedTool = {
          name: toolInfo.name,
          description: toolInfo.description,
          inputSchema,
          execute: async (args) => {
            const result = await this.nativeTesting.executeTool(toolInfo.name, JSON.stringify(args));
            return this.convertToToolResponse(result);
          },
          inputValidator: jsonSchemaToZod$1(inputSchema)
        };
        this.bridge.tools.set(toolInfo.name, validatedTool);
      } catch (error) {
        console.error(`[Native Adapter] Failed to sync tool "${toolInfo.name}":`, error);
      }
      this.notifyMCPServers();
    } finally {
      this.syncInProgress = false;
    }
  }
  /**
  * Converts native API result to MCP ToolResponse format.
  * Native API returns simplified values (string, number, object, etc.)
  * which need to be wrapped in the MCP CallToolResult format.
  *
  * @param {unknown} result - The result from native executeTool()
  * @returns {ToolResponse} Formatted MCP ToolResponse
  * @private
  */
  convertToToolResponse(result) {
    if (typeof result === "string") return { content: [{
      type: "text",
      text: result
    }] };
    if (result === void 0 || result === null) return { content: [{
      type: "text",
      text: ""
    }] };
    if (typeof result === "object") return {
      content: [{
        type: "text",
        text: JSON.stringify(result, null, 2)
      }],
      structuredContent: result
    };
    return { content: [{
      type: "text",
      text: String(result)
    }] };
  }
  /**
  * Notifies all connected MCP servers that the tools list has changed.
  *
  * @private
  */
  notifyMCPServers() {
    if (this.bridge.tabServer?.notification) this.bridge.tabServer.notification({
      method: "notifications/tools/list_changed",
      params: {}
    });
    if (this.bridge.iframeServer?.notification) this.bridge.iframeServer.notification({
      method: "notifications/tools/list_changed",
      params: {}
    });
  }
  /**
  * Provides context (tools) to AI models via the native API.
  * Delegates to navigator.modelContext.provideContext().
  * Tool change callback will fire and trigger sync automatically.
  *
  * @param {ModelContextInput} context - Context containing tools to register
  */
  provideContext(context) {
    console.log("[Native Adapter] Delegating provideContext to native API");
    this.nativeContext.provideContext(context);
  }
  /**
  * Registers a single tool dynamically via the native API.
  * Delegates to navigator.modelContext.registerTool().
  * Tool change callback will fire and trigger sync automatically.
  *
  * @param {ToolDescriptor} tool - The tool descriptor to register
  * @returns {{unregister: () => void}} Object with unregister function
  */
  registerTool(tool) {
    console.log(`[Native Adapter] Delegating registerTool("${tool.name}") to native API`);
    return this.nativeContext.registerTool(tool);
  }
  /**
  * Unregisters a tool by name via the native API.
  * Delegates to navigator.modelContext.unregisterTool().
  *
  * @param {string} name - Name of the tool to unregister
  */
  unregisterTool(name) {
    console.log(`[Native Adapter] Delegating unregisterTool("${name}") to native API`);
    this.nativeContext.unregisterTool(name);
  }
  /**
  * Clears all registered tools via the native API.
  * Delegates to navigator.modelContext.clearContext().
  */
  clearContext() {
    console.log("[Native Adapter] Delegating clearContext to native API");
    this.nativeContext.clearContext();
  }
  /**
  * Executes a tool via the native API.
  * Delegates to navigator.modelContextTesting.executeTool() with JSON string args.
  *
  * @param {string} toolName - Name of the tool to execute
  * @param {Record<string, unknown>} args - Arguments to pass to the tool
  * @returns {Promise<ToolResponse>} The tool's response in MCP format
  * @internal
  */
  async executeTool(toolName, args) {
    console.log(`[Native Adapter] Executing tool "${toolName}" via native API`);
    try {
      const result = await this.nativeTesting.executeTool(toolName, JSON.stringify(args));
      return this.convertToToolResponse(result);
    } catch (error) {
      console.error(`[Native Adapter] Error executing tool "${toolName}":`, error);
      return {
        content: [{
          type: "text",
          text: `Error: ${error instanceof Error ? error.message : String(error)}`
        }],
        isError: true
      };
    }
  }
  /**
  * Lists all registered tools from the MCP bridge.
  * Returns tools synced from the native API.
  *
  * @returns {Array<{name: string, description: string, inputSchema: InputSchema}>} Array of tool descriptors
  */
  listTools() {
    return Array.from(this.bridge.tools.values()).map((tool) => ({
      name: tool.name,
      description: tool.description,
      inputSchema: tool.inputSchema,
      ...tool.outputSchema && { outputSchema: tool.outputSchema },
      ...tool.annotations && { annotations: tool.annotations }
    }));
  }
  /**
  * Registers a resource dynamically.
  * Note: Native Chromium API does not yet support resources.
  * This is a polyfill-only feature.
  */
  registerResource(_resource) {
    console.warn("[Native Adapter] registerResource is not supported by native API");
    return { unregister: () => {
    } };
  }
  /**
  * Unregisters a resource by URI.
  * Note: Native Chromium API does not yet support resources.
  */
  unregisterResource(_uri) {
    console.warn("[Native Adapter] unregisterResource is not supported by native API");
  }
  /**
  * Lists all registered resources.
  * Note: Native Chromium API does not yet support resources.
  */
  listResources() {
    return [];
  }
  /**
  * Lists all resource templates.
  * Note: Native Chromium API does not yet support resources.
  */
  listResourceTemplates() {
    return [];
  }
  /**
  * Reads a resource by URI.
  * Note: Native Chromium API does not yet support resources.
  * @internal
  */
  async readResource(_uri) {
    throw new Error("[Native Adapter] readResource is not supported by native API");
  }
  /**
  * Registers a prompt dynamically.
  * Note: Native Chromium API does not yet support prompts.
  * This is a polyfill-only feature.
  */
  registerPrompt(_prompt) {
    console.warn("[Native Adapter] registerPrompt is not supported by native API");
    return { unregister: () => {
    } };
  }
  /**
  * Unregisters a prompt by name.
  * Note: Native Chromium API does not yet support prompts.
  */
  unregisterPrompt(_name) {
    console.warn("[Native Adapter] unregisterPrompt is not supported by native API");
  }
  /**
  * Lists all registered prompts.
  * Note: Native Chromium API does not yet support prompts.
  */
  listPrompts() {
    return [];
  }
  /**
  * Gets a prompt with arguments.
  * Note: Native Chromium API does not yet support prompts.
  * @internal
  */
  async getPrompt(_name, _args) {
    throw new Error("[Native Adapter] getPrompt is not supported by native API");
  }
  /**
  * Adds an event listener for tool call events.
  * Delegates to the native API's addEventListener.
  *
  * @param {'toolcall'} type - Event type
  * @param {(event: ToolCallEvent) => void | Promise<void>} listener - Event handler
  * @param {boolean | AddEventListenerOptions} [options] - Event listener options
  */
  addEventListener(type, listener, options) {
    this.nativeContext.addEventListener(type, listener, options);
  }
  /**
  * Removes an event listener for tool call events.
  * Delegates to the native API's removeEventListener.
  *
  * @param {'toolcall'} type - Event type
  * @param {(event: ToolCallEvent) => void | Promise<void>} listener - Event handler
  * @param {boolean | EventListenerOptions} [options] - Event listener options
  */
  removeEventListener(type, listener, options) {
    this.nativeContext.removeEventListener(type, listener, options);
  }
  /**
  * Dispatches a tool call event.
  * Delegates to the native API's dispatchEvent.
  *
  * @param {Event} event - The event to dispatch
  * @returns {boolean} False if event was cancelled, true otherwise
  */
  dispatchEvent(event) {
    return this.nativeContext.dispatchEvent(event);
  }
  /**
  * Request an LLM completion from the connected client.
  * Note: Native Chromium API does not yet support sampling.
  * This is handled by the polyfill.
  */
  async createMessage(params) {
    console.log("[Native Adapter] Requesting sampling from client");
    const underlyingServer = this.bridge.tabServer.server;
    if (!underlyingServer?.createMessage) throw new Error("Sampling is not supported: no connected client with sampling capability");
    return underlyingServer.createMessage(params);
  }
  /**
  * Request user input from the connected client.
  * Note: Native Chromium API does not yet support elicitation.
  * This is handled by the polyfill.
  */
  async elicitInput(params) {
    console.log("[Native Adapter] Requesting elicitation from client");
    const underlyingServer = this.bridge.tabServer.server;
    if (!underlyingServer?.elicitInput) throw new Error("Elicitation is not supported: no connected client with elicitation capability");
    return underlyingServer.elicitInput(params);
  }
};
var WebToolCallEvent = class extends Event {
  name;
  arguments;
  _response = null;
  _responded = false;
  /**
  * Creates a new ToolCallEvent.
  *
  * @param {string} toolName - Name of the tool being called
  * @param {Record<string, unknown>} args - Validated arguments for the tool
  */
  constructor(toolName, args) {
    super("toolcall", { cancelable: true });
    this.name = toolName;
    this.arguments = args;
  }
  /**
  * Provides a response for this tool call, preventing the default tool execution.
  *
  * @param {ToolResponse} response - The response to use instead of executing the tool
  * @throws {Error} If a response has already been provided
  */
  respondWith(response) {
    if (this._responded) throw new Error("Response already provided for this tool call");
    this._response = response;
    this._responded = true;
  }
  /**
  * Gets the response provided via respondWith().
  *
  * @returns {ToolResponse | null} The response, or null if none provided
  */
  getResponse() {
    return this._response;
  }
  /**
  * Checks whether a response has been provided for this tool call.
  *
  * @returns {boolean} True if respondWith() was called
  */
  hasResponse() {
    return this._responded;
  }
};
var RAPID_DUPLICATE_WINDOW_MS = 50;
var WebModelContextTesting = class {
  toolCallHistory = [];
  mockResponses = /* @__PURE__ */ new Map();
  toolsChangedCallbacks = /* @__PURE__ */ new Set();
  bridge;
  /**
  * Creates a new WebModelContextTesting instance.
  *
  * @param {MCPBridge} bridge - The MCP bridge instance to test
  */
  constructor(bridge) {
    this.bridge = bridge;
  }
  /**
  * Records a tool call in the history.
  * Called internally by WebModelContext when tools are executed.
  *
  * @param {string} toolName - Name of the tool that was called
  * @param {Record<string, unknown>} args - Arguments passed to the tool
  * @internal
  */
  recordToolCall(toolName, args) {
    this.toolCallHistory.push({
      toolName,
      arguments: args,
      timestamp: Date.now()
    });
  }
  /**
  * Checks if a mock response is registered for a specific tool.
  *
  * @param {string} toolName - Name of the tool to check
  * @returns {boolean} True if a mock response exists
  * @internal
  */
  hasMockResponse(toolName) {
    return this.mockResponses.has(toolName);
  }
  /**
  * Retrieves the mock response for a specific tool.
  *
  * @param {string} toolName - Name of the tool
  * @returns {ToolResponse | undefined} The mock response, or undefined if none exists
  * @internal
  */
  getMockResponse(toolName) {
    return this.mockResponses.get(toolName);
  }
  /**
  * Notifies all registered callbacks that the tools list has changed.
  * Called internally when tools are registered, unregistered, or cleared.
  *
  * @internal
  */
  notifyToolsChanged() {
    for (const callback of this.toolsChangedCallbacks) try {
      callback();
    } catch (error) {
      console.error("[Model Context Testing] Error in tools changed callback:", error);
    }
  }
  /**
  * Executes a tool directly with JSON string input (Chromium native API).
  * Parses the JSON input, validates it, and executes the tool.
  *
  * @param {string} toolName - Name of the tool to execute
  * @param {string} inputArgsJson - JSON string of input arguments
  * @returns {Promise<unknown>} The tool's result, or undefined on error
  * @throws {SyntaxError} If the input JSON is invalid
  * @throws {Error} If the tool does not exist
  */
  async executeTool(toolName, inputArgsJson) {
    console.log(`[Model Context Testing] Executing tool: ${toolName}`);
    let args;
    try {
      args = JSON.parse(inputArgsJson);
    } catch (error) {
      throw new SyntaxError(`Invalid JSON input: ${error instanceof Error ? error.message : String(error)}`);
    }
    if (!this.bridge.tools.get(toolName)) throw new Error(`Tool not found: ${toolName}`);
    const result = await this.bridge.modelContext.executeTool(toolName, args);
    if (result.isError) return;
    if (result.structuredContent) return result.structuredContent;
    if (result.content && result.content.length > 0) {
      const firstContent = result.content[0];
      if (firstContent && firstContent.type === "text") return firstContent.text;
    }
  }
  /**
  * Lists all registered tools with inputSchema as JSON string (Chromium native API).
  * Returns an array of ToolInfo objects where inputSchema is stringified.
  *
  * @returns {Array<{name: string, description: string, inputSchema: string}>} Array of tool information
  */
  listTools() {
    return this.bridge.modelContext.listTools().map((tool) => ({
      name: tool.name,
      description: tool.description,
      inputSchema: JSON.stringify(tool.inputSchema)
    }));
  }
  /**
  * Registers a callback that fires when the tools list changes (Chromium native API).
  * The callback will be invoked on registerTool, unregisterTool, provideContext, and clearContext.
  *
  * @param {() => void} callback - Function to call when tools change
  */
  registerToolsChangedCallback(callback) {
    this.toolsChangedCallbacks.add(callback);
    console.log("[Model Context Testing] Tools changed callback registered");
  }
  /**
  * Gets all tool calls that have been recorded (polyfill extension).
  *
  * @returns {Array<{toolName: string, arguments: Record<string, unknown>, timestamp: number}>} Tool call history
  */
  getToolCalls() {
    return [...this.toolCallHistory];
  }
  /**
  * Clears the tool call history (polyfill extension).
  */
  clearToolCalls() {
    this.toolCallHistory = [];
    console.log("[Model Context Testing] Tool call history cleared");
  }
  /**
  * Sets a mock response for a specific tool (polyfill extension).
  * When set, the tool's execute function will be bypassed.
  *
  * @param {string} toolName - Name of the tool to mock
  * @param {ToolResponse} response - The mock response to return
  */
  setMockToolResponse(toolName, response) {
    this.mockResponses.set(toolName, response);
    console.log(`[Model Context Testing] Mock response set for tool: ${toolName}`);
  }
  /**
  * Clears the mock response for a specific tool (polyfill extension).
  *
  * @param {string} toolName - Name of the tool
  */
  clearMockToolResponse(toolName) {
    this.mockResponses.delete(toolName);
    console.log(`[Model Context Testing] Mock response cleared for tool: ${toolName}`);
  }
  /**
  * Clears all mock tool responses (polyfill extension).
  */
  clearAllMockToolResponses() {
    this.mockResponses.clear();
    console.log("[Model Context Testing] All mock responses cleared");
  }
  /**
  * Gets the current tools registered in the system (polyfill extension).
  *
  * @returns {ReturnType<InternalModelContext['listTools']>} Array of registered tools
  */
  getRegisteredTools() {
    return this.bridge.modelContext.listTools();
  }
  /**
  * Resets the entire testing state (polyfill extension).
  * Clears both tool call history and all mock responses.
  */
  reset() {
    this.clearToolCalls();
    this.clearAllMockToolResponses();
    console.log("[Model Context Testing] Testing state reset");
  }
};
var WebModelContext = class {
  bridge;
  eventTarget;
  provideContextTools;
  dynamicTools;
  provideContextResources;
  dynamicResources;
  provideContextPrompts;
  dynamicPrompts;
  toolRegistrationTimestamps;
  resourceRegistrationTimestamps;
  promptRegistrationTimestamps;
  toolUnregisterFunctions;
  resourceUnregisterFunctions;
  promptUnregisterFunctions;
  /**
  * Tracks which list change notifications are pending.
  * Uses microtask-based batching to coalesce rapid registrations
  * (e.g., React mount phase) into a single notification per list type.
  */
  pendingNotifications = /* @__PURE__ */ new Set();
  testingAPI;
  /**
  * Creates a new WebModelContext instance.
  *
  * @param {MCPBridge} bridge - The MCP bridge to use for communication
  */
  constructor(bridge) {
    this.bridge = bridge;
    this.eventTarget = new EventTarget();
    this.provideContextTools = /* @__PURE__ */ new Map();
    this.dynamicTools = /* @__PURE__ */ new Map();
    this.toolRegistrationTimestamps = /* @__PURE__ */ new Map();
    this.toolUnregisterFunctions = /* @__PURE__ */ new Map();
    this.provideContextResources = /* @__PURE__ */ new Map();
    this.dynamicResources = /* @__PURE__ */ new Map();
    this.resourceRegistrationTimestamps = /* @__PURE__ */ new Map();
    this.resourceUnregisterFunctions = /* @__PURE__ */ new Map();
    this.provideContextPrompts = /* @__PURE__ */ new Map();
    this.dynamicPrompts = /* @__PURE__ */ new Map();
    this.promptRegistrationTimestamps = /* @__PURE__ */ new Map();
    this.promptUnregisterFunctions = /* @__PURE__ */ new Map();
  }
  /**
  * Sets the testing API instance.
  * Called during initialization to enable testing features.
  *
  * @param {WebModelContextTesting} testingAPI - The testing API instance
  * @internal
  */
  setTestingAPI(testingAPI) {
    this.testingAPI = testingAPI;
  }
  /**
  * Adds an event listener for tool call events.
  *
  * @param {'toolcall'} type - Event type (only 'toolcall' is supported)
  * @param {(event: ToolCallEvent) => void | Promise<void>} listener - Event handler function
  * @param {boolean | AddEventListenerOptions} [options] - Event listener options
  */
  addEventListener(type, listener, options) {
    this.eventTarget.addEventListener(type, listener, options);
  }
  /**
  * Removes an event listener for tool call events.
  *
  * @param {'toolcall'} type - Event type (only 'toolcall' is supported)
  * @param {(event: ToolCallEvent) => void | Promise<void>} listener - Event handler function
  * @param {boolean | EventListenerOptions} [options] - Event listener options
  */
  removeEventListener(type, listener, options) {
    this.eventTarget.removeEventListener(type, listener, options);
  }
  /**
  * Dispatches a tool call event to all registered listeners.
  *
  * @param {Event} event - The event to dispatch
  * @returns {boolean} False if event was cancelled, true otherwise
  */
  dispatchEvent(event) {
    return this.eventTarget.dispatchEvent(event);
  }
  /**
  * Provides context (tools, resources, prompts) to AI models by registering base items (Bucket A).
  * Clears and replaces all previously registered base items while preserving
  * dynamic items registered via register* methods.
  *
  * @param {ModelContextInput} context - Context containing tools, resources, and prompts to register
  * @throws {Error} If a name/uri collides with existing dynamic items
  */
  provideContext(context) {
    const toolCount = context.tools?.length ?? 0;
    const resourceCount = context.resources?.length ?? 0;
    const promptCount = context.prompts?.length ?? 0;
    console.log(`[Web Model Context] provideContext: ${toolCount} tools, ${resourceCount} resources, ${promptCount} prompts`);
    this.provideContextTools.clear();
    this.provideContextResources.clear();
    this.provideContextPrompts.clear();
    for (const tool of context.tools ?? []) {
      if (this.dynamicTools.has(tool.name)) throw new Error(`[Web Model Context] Tool name collision: "${tool.name}" is already registered via registerTool(). Please use a different name or unregister the dynamic tool first.`);
      const { jsonSchema: inputJson, zodValidator: inputZod } = normalizeSchema(tool.inputSchema);
      const normalizedOutput = tool.outputSchema ? normalizeSchema(tool.outputSchema) : null;
      const validatedTool = {
        name: tool.name,
        description: tool.description,
        inputSchema: inputJson,
        ...normalizedOutput && { outputSchema: normalizedOutput.jsonSchema },
        ...tool.annotations && { annotations: tool.annotations },
        execute: tool.execute,
        inputValidator: inputZod,
        ...normalizedOutput && { outputValidator: normalizedOutput.zodValidator }
      };
      this.provideContextTools.set(tool.name, validatedTool);
    }
    for (const resource of context.resources ?? []) {
      if (this.dynamicResources.has(resource.uri)) throw new Error(`[Web Model Context] Resource URI collision: "${resource.uri}" is already registered via registerResource(). Please use a different URI or unregister the dynamic resource first.`);
      const validatedResource = this.validateResource(resource);
      this.provideContextResources.set(resource.uri, validatedResource);
    }
    for (const prompt of context.prompts ?? []) {
      if (this.dynamicPrompts.has(prompt.name)) throw new Error(`[Web Model Context] Prompt name collision: "${prompt.name}" is already registered via registerPrompt(). Please use a different name or unregister the dynamic prompt first.`);
      const validatedPrompt = this.validatePrompt(prompt);
      this.provideContextPrompts.set(prompt.name, validatedPrompt);
    }
    this.updateBridgeTools();
    this.updateBridgeResources();
    this.updateBridgePrompts();
    this.scheduleListChanged("tools");
    this.scheduleListChanged("resources");
    this.scheduleListChanged("prompts");
  }
  /**
  * Validates and normalizes a resource descriptor.
  * @private
  */
  validateResource(resource) {
    const templateParamRegex = /\{([^}]+)\}/g;
    const templateParams = [];
    for (const match of resource.uri.matchAll(templateParamRegex)) {
      const paramName = match[1];
      if (paramName) templateParams.push(paramName);
    }
    return {
      uri: resource.uri,
      name: resource.name,
      description: resource.description,
      mimeType: resource.mimeType,
      read: resource.read,
      isTemplate: templateParams.length > 0,
      templateParams
    };
  }
  /**
  * Validates and normalizes a prompt descriptor.
  * @private
  */
  validatePrompt(prompt) {
    let argsSchema;
    let argsValidator;
    if (prompt.argsSchema) {
      const normalized = normalizeSchema(prompt.argsSchema);
      argsSchema = normalized.jsonSchema;
      argsValidator = normalized.zodValidator;
    }
    return {
      name: prompt.name,
      description: prompt.description,
      argsSchema,
      get: prompt.get,
      argsValidator
    };
  }
  /**
  * Registers a single tool dynamically (Bucket B).
  * Dynamic tools persist across provideContext() calls and can be independently managed.
  *
  * @param {ToolDescriptor} tool - The tool descriptor to register
  * @returns {{unregister: () => void}} Object with unregister function
  * @throws {Error} If tool name collides with existing tools
  */
  registerTool(tool) {
    console.log(`[Web Model Context] Registering tool dynamically: ${tool.name}`);
    const now = Date.now();
    const lastRegistration = this.toolRegistrationTimestamps.get(tool.name);
    if (lastRegistration && now - lastRegistration < RAPID_DUPLICATE_WINDOW_MS) {
      console.warn(`[Web Model Context] Tool "${tool.name}" registered multiple times within ${RAPID_DUPLICATE_WINDOW_MS}ms. This is likely due to React Strict Mode double-mounting. Ignoring duplicate registration.`);
      const existingUnregister = this.toolUnregisterFunctions.get(tool.name);
      if (existingUnregister) return { unregister: existingUnregister };
    }
    if (this.provideContextTools.has(tool.name)) throw new Error(`[Web Model Context] Tool name collision: "${tool.name}" is already registered via provideContext(). Please use a different name or update your provideContext() call.`);
    if (this.dynamicTools.has(tool.name)) throw new Error(`[Web Model Context] Tool name collision: "${tool.name}" is already registered via registerTool(). Please unregister it first or use a different name.`);
    const { jsonSchema: inputJson, zodValidator: inputZod } = normalizeSchema(tool.inputSchema);
    const normalizedOutput = tool.outputSchema ? normalizeSchema(tool.outputSchema) : null;
    const validatedTool = {
      name: tool.name,
      description: tool.description,
      inputSchema: inputJson,
      ...normalizedOutput && { outputSchema: normalizedOutput.jsonSchema },
      ...tool.annotations && { annotations: tool.annotations },
      execute: tool.execute,
      inputValidator: inputZod,
      ...normalizedOutput && { outputValidator: normalizedOutput.zodValidator }
    };
    this.dynamicTools.set(tool.name, validatedTool);
    this.toolRegistrationTimestamps.set(tool.name, now);
    this.updateBridgeTools();
    this.scheduleListChanged("tools");
    const unregisterFn = () => {
      console.log(`[Web Model Context] Unregistering tool: ${tool.name}`);
      if (this.provideContextTools.has(tool.name)) throw new Error(`[Web Model Context] Cannot unregister tool "${tool.name}": This tool was registered via provideContext(). Use provideContext() to update the base tool set.`);
      if (!this.dynamicTools.has(tool.name)) {
        console.warn(`[Web Model Context] Tool "${tool.name}" is not registered, ignoring unregister call`);
        return;
      }
      this.dynamicTools.delete(tool.name);
      this.toolRegistrationTimestamps.delete(tool.name);
      this.toolUnregisterFunctions.delete(tool.name);
      this.updateBridgeTools();
      this.scheduleListChanged("tools");
    };
    this.toolUnregisterFunctions.set(tool.name, unregisterFn);
    return { unregister: unregisterFn };
  }
  /**
  * Registers a single resource dynamically (Bucket B).
  * Dynamic resources persist across provideContext() calls and can be independently managed.
  *
  * @param {ResourceDescriptor} resource - The resource descriptor to register
  * @returns {{unregister: () => void}} Object with unregister function
  * @throws {Error} If resource URI collides with existing resources
  */
  registerResource(resource) {
    console.log(`[Web Model Context] Registering resource dynamically: ${resource.uri}`);
    const now = Date.now();
    const lastRegistration = this.resourceRegistrationTimestamps.get(resource.uri);
    if (lastRegistration && now - lastRegistration < RAPID_DUPLICATE_WINDOW_MS) {
      console.warn(`[Web Model Context] Resource "${resource.uri}" registered multiple times within ${RAPID_DUPLICATE_WINDOW_MS}ms. This is likely due to React Strict Mode double-mounting. Ignoring duplicate registration.`);
      const existingUnregister = this.resourceUnregisterFunctions.get(resource.uri);
      if (existingUnregister) return { unregister: existingUnregister };
    }
    if (this.provideContextResources.has(resource.uri)) throw new Error(`[Web Model Context] Resource URI collision: "${resource.uri}" is already registered via provideContext(). Please use a different URI or update your provideContext() call.`);
    if (this.dynamicResources.has(resource.uri)) throw new Error(`[Web Model Context] Resource URI collision: "${resource.uri}" is already registered via registerResource(). Please unregister it first or use a different URI.`);
    const validatedResource = this.validateResource(resource);
    this.dynamicResources.set(resource.uri, validatedResource);
    this.resourceRegistrationTimestamps.set(resource.uri, now);
    this.updateBridgeResources();
    this.scheduleListChanged("resources");
    const unregisterFn = () => {
      console.log(`[Web Model Context] Unregistering resource: ${resource.uri}`);
      if (this.provideContextResources.has(resource.uri)) throw new Error(`[Web Model Context] Cannot unregister resource "${resource.uri}": This resource was registered via provideContext(). Use provideContext() to update the base resource set.`);
      if (!this.dynamicResources.has(resource.uri)) {
        console.warn(`[Web Model Context] Resource "${resource.uri}" is not registered, ignoring unregister call`);
        return;
      }
      this.dynamicResources.delete(resource.uri);
      this.resourceRegistrationTimestamps.delete(resource.uri);
      this.resourceUnregisterFunctions.delete(resource.uri);
      this.updateBridgeResources();
      this.scheduleListChanged("resources");
    };
    this.resourceUnregisterFunctions.set(resource.uri, unregisterFn);
    return { unregister: unregisterFn };
  }
  /**
  * Unregisters a resource by URI.
  * Can unregister resources from either Bucket A (provideContext) or Bucket B (registerResource).
  *
  * @param {string} uri - URI of the resource to unregister
  */
  unregisterResource(uri) {
    console.log(`[Web Model Context] Unregistering resource: ${uri}`);
    const inProvideContext = this.provideContextResources.has(uri);
    const inDynamic = this.dynamicResources.has(uri);
    if (!inProvideContext && !inDynamic) {
      console.warn(`[Web Model Context] Resource "${uri}" is not registered, ignoring unregister call`);
      return;
    }
    if (inProvideContext) this.provideContextResources.delete(uri);
    if (inDynamic) {
      this.dynamicResources.delete(uri);
      this.resourceRegistrationTimestamps.delete(uri);
      this.resourceUnregisterFunctions.delete(uri);
    }
    this.updateBridgeResources();
    this.scheduleListChanged("resources");
  }
  /**
  * Lists all registered resources in MCP format.
  * Returns static resources from both buckets (not templates).
  *
  * @returns {Resource[]} Array of resource descriptors
  */
  listResources() {
    return Array.from(this.bridge.resources.values()).filter((r) => !r.isTemplate).map((resource) => ({
      uri: resource.uri,
      name: resource.name,
      description: resource.description,
      mimeType: resource.mimeType
    }));
  }
  /**
  * Lists all registered resource templates.
  * Returns only resources with URI templates (dynamic resources).
  *
  * @returns {Array<{uriTemplate: string, name: string, description?: string, mimeType?: string}>}
  */
  listResourceTemplates() {
    return Array.from(this.bridge.resources.values()).filter((r) => r.isTemplate).map((resource) => ({
      uriTemplate: resource.uri,
      name: resource.name,
      ...resource.description !== void 0 && { description: resource.description },
      ...resource.mimeType !== void 0 && { mimeType: resource.mimeType }
    }));
  }
  /**
  * Registers a single prompt dynamically (Bucket B).
  * Dynamic prompts persist across provideContext() calls and can be independently managed.
  *
  * @param {PromptDescriptor} prompt - The prompt descriptor to register
  * @returns {{unregister: () => void}} Object with unregister function
  * @throws {Error} If prompt name collides with existing prompts
  */
  registerPrompt(prompt) {
    console.log(`[Web Model Context] Registering prompt dynamically: ${prompt.name}`);
    const now = Date.now();
    const lastRegistration = this.promptRegistrationTimestamps.get(prompt.name);
    if (lastRegistration && now - lastRegistration < RAPID_DUPLICATE_WINDOW_MS) {
      console.warn(`[Web Model Context] Prompt "${prompt.name}" registered multiple times within ${RAPID_DUPLICATE_WINDOW_MS}ms. This is likely due to React Strict Mode double-mounting. Ignoring duplicate registration.`);
      const existingUnregister = this.promptUnregisterFunctions.get(prompt.name);
      if (existingUnregister) return { unregister: existingUnregister };
    }
    if (this.provideContextPrompts.has(prompt.name)) throw new Error(`[Web Model Context] Prompt name collision: "${prompt.name}" is already registered via provideContext(). Please use a different name or update your provideContext() call.`);
    if (this.dynamicPrompts.has(prompt.name)) throw new Error(`[Web Model Context] Prompt name collision: "${prompt.name}" is already registered via registerPrompt(). Please unregister it first or use a different name.`);
    const validatedPrompt = this.validatePrompt(prompt);
    this.dynamicPrompts.set(prompt.name, validatedPrompt);
    this.promptRegistrationTimestamps.set(prompt.name, now);
    this.updateBridgePrompts();
    this.scheduleListChanged("prompts");
    const unregisterFn = () => {
      console.log(`[Web Model Context] Unregistering prompt: ${prompt.name}`);
      if (this.provideContextPrompts.has(prompt.name)) throw new Error(`[Web Model Context] Cannot unregister prompt "${prompt.name}": This prompt was registered via provideContext(). Use provideContext() to update the base prompt set.`);
      if (!this.dynamicPrompts.has(prompt.name)) {
        console.warn(`[Web Model Context] Prompt "${prompt.name}" is not registered, ignoring unregister call`);
        return;
      }
      this.dynamicPrompts.delete(prompt.name);
      this.promptRegistrationTimestamps.delete(prompt.name);
      this.promptUnregisterFunctions.delete(prompt.name);
      this.updateBridgePrompts();
      this.scheduleListChanged("prompts");
    };
    this.promptUnregisterFunctions.set(prompt.name, unregisterFn);
    return { unregister: unregisterFn };
  }
  /**
  * Unregisters a prompt by name.
  * Can unregister prompts from either Bucket A (provideContext) or Bucket B (registerPrompt).
  *
  * @param {string} name - Name of the prompt to unregister
  */
  unregisterPrompt(name) {
    console.log(`[Web Model Context] Unregistering prompt: ${name}`);
    const inProvideContext = this.provideContextPrompts.has(name);
    const inDynamic = this.dynamicPrompts.has(name);
    if (!inProvideContext && !inDynamic) {
      console.warn(`[Web Model Context] Prompt "${name}" is not registered, ignoring unregister call`);
      return;
    }
    if (inProvideContext) this.provideContextPrompts.delete(name);
    if (inDynamic) {
      this.dynamicPrompts.delete(name);
      this.promptRegistrationTimestamps.delete(name);
      this.promptUnregisterFunctions.delete(name);
    }
    this.updateBridgePrompts();
    this.scheduleListChanged("prompts");
  }
  /**
  * Lists all registered prompts in MCP format.
  * Returns prompts from both buckets.
  *
  * @returns {Prompt[]} Array of prompt descriptors
  */
  listPrompts() {
    return Array.from(this.bridge.prompts.values()).map((prompt) => ({
      name: prompt.name,
      description: prompt.description,
      arguments: prompt.argsSchema?.properties ? Object.entries(prompt.argsSchema.properties).map(([name, schema]) => ({
        name,
        description: schema.description,
        required: prompt.argsSchema?.required?.includes(name) ?? false
      })) : void 0
    }));
  }
  /**
  * Unregisters a tool by name (Chromium native API).
  * Can unregister tools from either Bucket A (provideContext) or Bucket B (registerTool).
  *
  * @param {string} name - Name of the tool to unregister
  */
  unregisterTool(name) {
    console.log(`[Web Model Context] Unregistering tool: ${name}`);
    const inProvideContext = this.provideContextTools.has(name);
    const inDynamic = this.dynamicTools.has(name);
    if (!inProvideContext && !inDynamic) {
      console.warn(`[Web Model Context] Tool "${name}" is not registered, ignoring unregister call`);
      return;
    }
    if (inProvideContext) this.provideContextTools.delete(name);
    if (inDynamic) {
      this.dynamicTools.delete(name);
      this.toolRegistrationTimestamps.delete(name);
      this.toolUnregisterFunctions.delete(name);
    }
    this.updateBridgeTools();
    this.scheduleListChanged("tools");
  }
  /**
  * Clears all registered context from both buckets (Chromium native API).
  * Removes all tools, resources, and prompts registered via provideContext() and register* methods.
  */
  clearContext() {
    console.log("[Web Model Context] Clearing all context (tools, resources, prompts)");
    this.provideContextTools.clear();
    this.dynamicTools.clear();
    this.toolRegistrationTimestamps.clear();
    this.toolUnregisterFunctions.clear();
    this.provideContextResources.clear();
    this.dynamicResources.clear();
    this.resourceRegistrationTimestamps.clear();
    this.resourceUnregisterFunctions.clear();
    this.provideContextPrompts.clear();
    this.dynamicPrompts.clear();
    this.promptRegistrationTimestamps.clear();
    this.promptUnregisterFunctions.clear();
    this.updateBridgeTools();
    this.updateBridgeResources();
    this.updateBridgePrompts();
    this.scheduleListChanged("tools");
    this.scheduleListChanged("resources");
    this.scheduleListChanged("prompts");
  }
  /**
  * Updates the bridge tools map with merged tools from both buckets.
  * The final tool list is the union of Bucket A (provideContext) and Bucket B (dynamic).
  *
  * @private
  */
  updateBridgeTools() {
    this.bridge.tools.clear();
    for (const [name, tool] of this.provideContextTools) this.bridge.tools.set(name, tool);
    for (const [name, tool] of this.dynamicTools) this.bridge.tools.set(name, tool);
    console.log(`[Web Model Context] Updated bridge with ${this.provideContextTools.size} base tools + ${this.dynamicTools.size} dynamic tools = ${this.bridge.tools.size} total`);
  }
  /**
  * Notifies all servers and testing callbacks that the tools list has changed.
  * Sends MCP notifications to connected servers and invokes registered testing callbacks.
  *
  * @private
  */
  notifyToolsListChanged() {
    if (this.bridge.tabServer.notification) this.bridge.tabServer.notification({
      method: "notifications/tools/list_changed",
      params: {}
    });
    if (this.bridge.iframeServer?.notification) this.bridge.iframeServer.notification({
      method: "notifications/tools/list_changed",
      params: {}
    });
    if (this.testingAPI && "notifyToolsChanged" in this.testingAPI) this.testingAPI.notifyToolsChanged();
  }
  /**
  * Updates the bridge resources map with merged resources from both buckets.
  *
  * @private
  */
  updateBridgeResources() {
    this.bridge.resources.clear();
    for (const [uri, resource] of this.provideContextResources) this.bridge.resources.set(uri, resource);
    for (const [uri, resource] of this.dynamicResources) this.bridge.resources.set(uri, resource);
    console.log(`[Web Model Context] Updated bridge with ${this.provideContextResources.size} base resources + ${this.dynamicResources.size} dynamic resources = ${this.bridge.resources.size} total`);
  }
  /**
  * Notifies all servers that the resources list has changed.
  *
  * @private
  */
  notifyResourcesListChanged() {
    if (this.bridge.tabServer.notification) this.bridge.tabServer.notification({
      method: "notifications/resources/list_changed",
      params: {}
    });
    if (this.bridge.iframeServer?.notification) this.bridge.iframeServer.notification({
      method: "notifications/resources/list_changed",
      params: {}
    });
  }
  /**
  * Updates the bridge prompts map with merged prompts from both buckets.
  *
  * @private
  */
  updateBridgePrompts() {
    this.bridge.prompts.clear();
    for (const [name, prompt] of this.provideContextPrompts) this.bridge.prompts.set(name, prompt);
    for (const [name, prompt] of this.dynamicPrompts) this.bridge.prompts.set(name, prompt);
    console.log(`[Web Model Context] Updated bridge with ${this.provideContextPrompts.size} base prompts + ${this.dynamicPrompts.size} dynamic prompts = ${this.bridge.prompts.size} total`);
  }
  /**
  * Notifies all servers that the prompts list has changed.
  *
  * @private
  */
  notifyPromptsListChanged() {
    if (this.bridge.tabServer.notification) this.bridge.tabServer.notification({
      method: "notifications/prompts/list_changed",
      params: {}
    });
    if (this.bridge.iframeServer?.notification) this.bridge.iframeServer.notification({
      method: "notifications/prompts/list_changed",
      params: {}
    });
  }
  /**
  * Schedules a list changed notification using microtask batching.
  * Multiple calls for the same list type within the same task are coalesced
  * into a single notification. This dramatically reduces notification spam
  * during React mount/unmount cycles.
  *
  * @param listType - The type of list that changed ('tools' | 'resources' | 'prompts')
  * @private
  */
  scheduleListChanged(listType) {
    if (this.pendingNotifications.has(listType)) return;
    this.pendingNotifications.add(listType);
    queueMicrotask(() => {
      this.pendingNotifications.delete(listType);
      switch (listType) {
        case "tools":
          this.notifyToolsListChanged();
          break;
        case "resources":
          this.notifyResourcesListChanged();
          break;
        case "prompts":
          this.notifyPromptsListChanged();
          break;
        default: {
          const _exhaustive = listType;
          console.error(`[Web Model Context] Unknown list type: ${_exhaustive}`);
        }
      }
    });
  }
  /**
  * Reads a resource by URI (internal use only by MCP bridge).
  * Handles both static resources and URI templates.
  *
  * @param {string} uri - The URI of the resource to read
  * @returns {Promise<{contents: ResourceContents[]}>} The resource contents
  * @throws {Error} If resource is not found
  * @internal
  */
  async readResource(uri) {
    console.log(`[Web Model Context] Reading resource: ${uri}`);
    const staticResource = this.bridge.resources.get(uri);
    if (staticResource && !staticResource.isTemplate) try {
      const parsedUri = new URL(uri);
      return await staticResource.read(parsedUri);
    } catch (error) {
      console.error(`[Web Model Context] Error reading resource ${uri}:`, error);
      throw error;
    }
    for (const resource of this.bridge.resources.values()) {
      if (!resource.isTemplate) continue;
      const params = this.matchUriTemplate(resource.uri, uri);
      if (params) try {
        const parsedUri = new URL(uri);
        return await resource.read(parsedUri, params);
      } catch (error) {
        console.error(`[Web Model Context] Error reading resource ${uri}:`, error);
        throw error;
      }
    }
    throw new Error(`Resource not found: ${uri}`);
  }
  /**
  * Matches a URI against a URI template and extracts parameters.
  *
  * @param {string} template - The URI template (e.g., "file://{path}")
  * @param {string} uri - The actual URI to match
  * @returns {Record<string, string> | null} Extracted parameters or null if no match
  * @private
  */
  matchUriTemplate(template, uri) {
    const paramNames = [];
    let regexPattern = template.replace(/[.*+?^${}()|[\]\\]/g, (char) => {
      if (char === "{" || char === "}") return char;
      return `\\${char}`;
    });
    regexPattern = regexPattern.replace(/\{([^}]+)\}/g, (_, paramName) => {
      paramNames.push(paramName);
      return "(.+)";
    });
    const regex = new RegExp(`^${regexPattern}$`);
    const match = uri.match(regex);
    if (!match) return null;
    const params = {};
    for (let i = 0; i < paramNames.length; i++) {
      const paramName = paramNames[i];
      const paramValue = match[i + 1];
      if (paramName !== void 0 && paramValue !== void 0) params[paramName] = paramValue;
    }
    return params;
  }
  /**
  * Gets a prompt with arguments (internal use only by MCP bridge).
  *
  * @param {string} name - Name of the prompt
  * @param {Record<string, unknown>} args - Arguments to pass to the prompt
  * @returns {Promise<{messages: PromptMessage[]}>} The prompt messages
  * @throws {Error} If prompt is not found
  * @internal
  */
  async getPrompt(name, args) {
    console.log(`[Web Model Context] Getting prompt: ${name}`);
    const prompt = this.bridge.prompts.get(name);
    if (!prompt) throw new Error(`Prompt not found: ${name}`);
    if (prompt.argsValidator && args) {
      const validation = validateWithZod(args, prompt.argsValidator);
      if (!validation.success) {
        console.error(`[Web Model Context] Argument validation failed for prompt ${name}:`, validation.error);
        throw new Error(`Argument validation error for prompt "${name}":
${validation.error}`);
      }
    }
    try {
      return await prompt.get(args ?? {});
    } catch (error) {
      console.error(`[Web Model Context] Error getting prompt ${name}:`, error);
      throw error;
    }
  }
  /**
  * Executes a tool with validation and event dispatch.
  * Follows this sequence:
  * 1. Validates input arguments against schema
  * 2. Records tool call in testing API (if available)
  * 3. Checks for mock response (if testing)
  * 4. Dispatches 'toolcall' event to listeners
  * 5. Executes tool function if not prevented
  * 6. Validates output (permissive mode - warns only)
  *
  * @param {string} toolName - Name of the tool to execute
  * @param {Record<string, unknown>} args - Arguments to pass to the tool
  * @returns {Promise<ToolResponse>} The tool's response
  * @throws {Error} If tool is not found
  * @internal
  */
  async executeTool(toolName, args) {
    const tool = this.bridge.tools.get(toolName);
    if (!tool) throw new Error(`Tool not found: ${toolName}`);
    console.log(`[Web Model Context] Validating input for tool: ${toolName}`);
    const validation = validateWithZod(args, tool.inputValidator);
    if (!validation.success) {
      console.error(`[Web Model Context] Input validation failed for ${toolName}:`, validation.error);
      return {
        content: [{
          type: "text",
          text: `Input validation error for tool "${toolName}":
${validation.error}`
        }],
        isError: true
      };
    }
    const validatedArgs = validation.data;
    if (this.testingAPI) this.testingAPI.recordToolCall(toolName, validatedArgs);
    if (this.testingAPI?.hasMockResponse(toolName)) {
      const mockResponse = this.testingAPI.getMockResponse(toolName);
      if (mockResponse) {
        console.log(`[Web Model Context] Returning mock response for tool: ${toolName}`);
        return mockResponse;
      }
    }
    const event = new WebToolCallEvent(toolName, validatedArgs);
    this.dispatchEvent(event);
    if (event.defaultPrevented && event.hasResponse()) {
      const response = event.getResponse();
      if (response) {
        console.log(`[Web Model Context] Tool ${toolName} handled by event listener`);
        return response;
      }
    }
    console.log(`[Web Model Context] Executing tool: ${toolName}`);
    try {
      const response = await tool.execute(validatedArgs);
      if (tool.outputValidator && response.structuredContent) {
        const outputValidation = validateWithZod(response.structuredContent, tool.outputValidator);
        if (!outputValidation.success) console.warn(`[Web Model Context] Output validation failed for ${toolName}:`, outputValidation.error);
      }
      return response;
    } catch (error) {
      console.error(`[Web Model Context] Error executing tool ${toolName}:`, error);
      return {
        content: [{
          type: "text",
          text: `Error: ${error instanceof Error ? error.message : String(error)}`
        }],
        isError: true
      };
    }
  }
  /**
  * Lists all registered tools in MCP format.
  * Returns tools from both buckets with full MCP specification including
  * annotations and output schemas.
  *
  * @returns {Array<{name: string, description: string, inputSchema: InputSchema, outputSchema?: InputSchema, annotations?: ToolAnnotations}>} Array of tool descriptors
  */
  listTools() {
    return Array.from(this.bridge.tools.values()).map((tool) => ({
      name: tool.name,
      description: tool.description,
      inputSchema: tool.inputSchema,
      ...tool.outputSchema && { outputSchema: tool.outputSchema },
      ...tool.annotations && { annotations: tool.annotations }
    }));
  }
  /**
  * Request an LLM completion from the connected client.
  * This sends a sampling request to the connected MCP client.
  *
  * @param {SamplingRequestParams} params - Parameters for the sampling request
  * @returns {Promise<SamplingResult>} The LLM completion result
  */
  async createMessage(params) {
    console.log("[Web Model Context] Requesting sampling from client");
    const underlyingServer = this.bridge.tabServer.server;
    if (!underlyingServer?.createMessage) throw new Error("Sampling is not supported: no connected client with sampling capability");
    return underlyingServer.createMessage(params);
  }
  /**
  * Request user input from the connected client.
  * This sends an elicitation request to the connected MCP client.
  *
  * @param {ElicitationParams} params - Parameters for the elicitation request
  * @returns {Promise<ElicitationResult>} The user's response
  */
  async elicitInput(params) {
    console.log("[Web Model Context] Requesting elicitation from client");
    const underlyingServer = this.bridge.tabServer.server;
    if (!underlyingServer?.elicitInput) throw new Error("Elicitation is not supported: no connected client with elicitation capability");
    return underlyingServer.elicitInput(params);
  }
};
function initializeMCPBridge(options) {
  console.log("[Web Model Context] Initializing MCP bridge");
  const hostname = window.location.hostname || "localhost";
  const transportOptions = options?.transport;
  const setupServerHandlers = (server, bridge$1) => {
    server.setRequestHandler(ListToolsRequestSchema, async () => {
      console.log("[MCP Bridge] Handling list_tools request");
      return { tools: bridge$1.modelContext.listTools() };
    });
    server.setRequestHandler(CallToolRequestSchema, async (request) => {
      console.log(`[MCP Bridge] Handling call_tool request: ${request.params.name}`);
      const toolName = request.params.name;
      const args = request.params.arguments || {};
      try {
        const response = await bridge$1.modelContext.executeTool(toolName, args);
        return {
          content: response.content,
          isError: response.isError,
          ...response.structuredContent && { structuredContent: response.structuredContent }
        };
      } catch (error) {
        console.error(`[MCP Bridge] Error calling tool ${toolName}:`, error);
        throw error;
      }
    });
    server.setRequestHandler(ListResourcesRequestSchema, async () => {
      console.log("[MCP Bridge] Handling list_resources request");
      return { resources: bridge$1.modelContext.listResources() };
    });
    server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
      console.log(`[MCP Bridge] Handling read_resource request: ${request.params.uri}`);
      try {
        return await bridge$1.modelContext.readResource(request.params.uri);
      } catch (error) {
        console.error(`[MCP Bridge] Error reading resource ${request.params.uri}:`, error);
        throw error;
      }
    });
    server.setRequestHandler(ListPromptsRequestSchema, async () => {
      console.log("[MCP Bridge] Handling list_prompts request");
      return { prompts: bridge$1.modelContext.listPrompts() };
    });
    server.setRequestHandler(GetPromptRequestSchema, async (request) => {
      console.log(`[MCP Bridge] Handling get_prompt request: ${request.params.name}`);
      try {
        return await bridge$1.modelContext.getPrompt(request.params.name, request.params.arguments);
      } catch (error) {
        console.error(`[MCP Bridge] Error getting prompt ${request.params.name}:`, error);
        throw error;
      }
    });
  };
  const customTransport = transportOptions?.create?.();
  if (customTransport) {
    console.log("[Web Model Context] Using custom transport");
    const server = new Server({
      name: hostname,
      version: "1.0.0"
    }, { capabilities: {
      tools: { listChanged: true },
      resources: { listChanged: true },
      prompts: { listChanged: true }
    } });
    const bridge$1 = {
      tabServer: server,
      tools: /* @__PURE__ */ new Map(),
      resources: /* @__PURE__ */ new Map(),
      prompts: /* @__PURE__ */ new Map(),
      modelContext: void 0,
      isInitialized: true
    };
    bridge$1.modelContext = new WebModelContext(bridge$1);
    setupServerHandlers(server, bridge$1);
    server.connect(customTransport);
    console.log("[Web Model Context] MCP server connected with custom transport");
    return bridge$1;
  }
  console.log("[Web Model Context] Using dual-server mode");
  const tabServerEnabled = transportOptions?.tabServer !== false;
  const tabServer = new Server({
    name: `${hostname}-tab`,
    version: "1.0.0"
  }, { capabilities: {
    tools: { listChanged: true },
    resources: { listChanged: true },
    prompts: { listChanged: true }
  } });
  const bridge = {
    tabServer,
    tools: /* @__PURE__ */ new Map(),
    resources: /* @__PURE__ */ new Map(),
    prompts: /* @__PURE__ */ new Map(),
    modelContext: void 0,
    isInitialized: true
  };
  bridge.modelContext = new WebModelContext(bridge);
  setupServerHandlers(tabServer, bridge);
  if (tabServerEnabled) {
    const { allowedOrigins, ...restTabServerOptions } = typeof transportOptions?.tabServer === "object" ? transportOptions.tabServer : {};
    const tabTransport = new p({
      allowedOrigins: allowedOrigins ?? ["*"],
      ...restTabServerOptions
    });
    tabServer.connect(tabTransport);
    console.log("[Web Model Context] Tab server connected");
  }
  const isInIframe = typeof window !== "undefined" && window.parent !== window;
  const iframeServerConfig = transportOptions?.iframeServer;
  if (iframeServerConfig !== false && (iframeServerConfig !== void 0 || isInIframe)) {
    console.log("[Web Model Context] Enabling iframe server");
    const iframeServer = new Server({
      name: `${hostname}-iframe`,
      version: "1.0.0"
    }, { capabilities: {
      tools: { listChanged: true },
      resources: { listChanged: true },
      prompts: { listChanged: true }
    } });
    setupServerHandlers(iframeServer, bridge);
    const { allowedOrigins, ...restIframeServerOptions } = typeof iframeServerConfig === "object" ? iframeServerConfig : {};
    const iframeTransport = new u({
      allowedOrigins: allowedOrigins ?? ["*"],
      ...restIframeServerOptions
    });
    iframeServer.connect(iframeTransport);
    bridge.iframeServer = iframeServer;
    console.log("[Web Model Context] Iframe server connected");
  }
  return bridge;
}
function initializeWebModelContext(options) {
  if (typeof window === "undefined") {
    console.warn("[Web Model Context] Not in browser environment, skipping initialization");
    return;
  }
  const effectiveOptions = options ?? window.__webModelContextOptions;
  const native = detectNativeAPI();
  if (native.hasNativeContext && native.hasNativeTesting) {
    const nativeContext = window.navigator.modelContext;
    const nativeTesting = window.navigator.modelContextTesting;
    if (!nativeContext || !nativeTesting) {
      console.error("[Web Model Context] Native API detection mismatch");
      return;
    }
    console.log("✅ [Web Model Context] Native Chromium API detected");
    console.log("   Using native implementation with MCP bridge synchronization");
    console.log("   Native API will automatically collect tools from embedded iframes");
    try {
      const bridge = initializeMCPBridge(effectiveOptions);
      bridge.modelContext = new NativeModelContextAdapter(bridge, nativeContext, nativeTesting);
      bridge.modelContextTesting = nativeTesting;
      Object.defineProperty(window, "__mcpBridge", {
        value: bridge,
        writable: false,
        configurable: true
      });
      console.log("✅ [Web Model Context] MCP bridge synced with native API");
      console.log("   MCP clients will receive automatic tool updates from native registry");
    } catch (error) {
      console.error("[Web Model Context] Failed to initialize native adapter:", error);
      throw error;
    }
    return;
  }
  if (native.hasNativeContext && !native.hasNativeTesting) {
    console.warn("[Web Model Context] Partial native API detected");
    console.warn("   navigator.modelContext exists but navigator.modelContextTesting is missing");
    console.warn("   Cannot sync with native API. Please enable experimental features:");
    console.warn("      - Navigate to chrome://flags");
    console.warn('      - Enable "Experimental Web Platform Features"');
    console.warn("      - Or launch with: --enable-experimental-web-platform-features");
    console.warn("   Skipping initialization to avoid conflicts");
    return;
  }
  if (window.navigator.modelContext) {
    console.warn("[Web Model Context] window.navigator.modelContext already exists, skipping initialization");
    return;
  }
  console.log("[Web Model Context] Native API not detected, installing polyfill");
  try {
    const bridge = initializeMCPBridge(effectiveOptions);
    Object.defineProperty(window.navigator, "modelContext", {
      value: bridge.modelContext,
      writable: false,
      configurable: false
    });
    Object.defineProperty(window, "__mcpBridge", {
      value: bridge,
      writable: false,
      configurable: true
    });
    console.log("✅ [Web Model Context] window.navigator.modelContext initialized successfully");
    console.log("[Model Context Testing] Installing polyfill");
    console.log("   💡 To use the native implementation in Chromium:");
    console.log("      - Navigate to chrome://flags");
    console.log('      - Enable "Experimental Web Platform Features"');
    console.log("      - Or launch with: --enable-experimental-web-platform-features");
    const testingAPI = new WebModelContextTesting(bridge);
    bridge.modelContextTesting = testingAPI;
    bridge.modelContext.setTestingAPI(testingAPI);
    Object.defineProperty(window.navigator, "modelContextTesting", {
      value: testingAPI,
      writable: false,
      configurable: true
    });
    console.log("✅ [Model Context Testing] Polyfill installed at window.navigator.modelContextTesting");
  } catch (error) {
    console.error("[Web Model Context] Failed to initialize:", error);
    throw error;
  }
}
function cleanupWebModelContext() {
  if (typeof window === "undefined") return;
  if (window.__mcpBridge) try {
    window.__mcpBridge.tabServer.close();
    if (window.__mcpBridge.iframeServer) window.__mcpBridge.iframeServer.close();
  } catch (error) {
    console.warn("[Web Model Context] Error closing MCP servers:", error);
  }
  delete window.navigator.modelContext;
  delete window.navigator.modelContextTesting;
  delete window.__mcpBridge;
  console.log("[Web Model Context] Cleaned up");
}
function mergeTransportOptions(base, override) {
  if (!base) return override;
  if (!override) return base;
  return {
    ...base,
    ...override,
    tabServer: {
      ...base.tabServer ?? {},
      ...override.tabServer ?? {}
    }
  };
}
function mergeInitOptions(base, override) {
  if (!base) return override;
  if (!override) return base;
  return {
    ...base,
    ...override,
    transport: mergeTransportOptions(base.transport ?? {}, override.transport ?? {})
  };
}
function parseScriptTagOptions(script) {
  if (!script || !script.dataset) return;
  const { dataset } = script;
  if (dataset.webmcpOptions) try {
    return JSON.parse(dataset.webmcpOptions);
  } catch (error) {
    console.error("[Web Model Context] Invalid JSON in data-webmcp-options:", error);
    return;
  }
  const options = {};
  let hasOptions = false;
  if (dataset.webmcpAutoInitialize !== void 0) {
    options.autoInitialize = dataset.webmcpAutoInitialize !== "false";
    hasOptions = true;
  }
  const tabServerOptions = {};
  let hasTabServerOptions = false;
  if (dataset.webmcpAllowedOrigins) {
    const origins = dataset.webmcpAllowedOrigins.split(",").map((origin) => origin.trim()).filter((origin) => origin.length > 0);
    if (origins.length > 0) {
      tabServerOptions.allowedOrigins = origins;
      hasOptions = true;
      hasTabServerOptions = true;
    }
  }
  if (dataset.webmcpChannelId) {
    tabServerOptions.channelId = dataset.webmcpChannelId;
    hasOptions = true;
    hasTabServerOptions = true;
  }
  if (hasTabServerOptions) options.transport = {
    ...options.transport ?? {},
    tabServer: {
      ...options.transport?.tabServer ?? {},
      ...tabServerOptions
    }
  };
  return hasOptions ? options : void 0;
}
if (typeof window !== "undefined" && typeof document !== "undefined") {
  const globalOptions = window.__webModelContextOptions;
  const scriptElement = document.currentScript;
  const scriptOptions = parseScriptTagOptions(scriptElement);
  const mergedOptions = mergeInitOptions(globalOptions, scriptOptions) ?? globalOptions ?? scriptOptions;
  if (mergedOptions) window.__webModelContextOptions = mergedOptions;
  const shouldAutoInitialize = mergedOptions?.autoInitialize !== false;
  try {
    if (shouldAutoInitialize) initializeWebModelContext(mergedOptions);
  } catch (error) {
    console.error("[Web Model Context] Auto-initialization failed:", error);
  }
}
export {
  cleanupWebModelContext,
  initializeWebModelContext,
  zodToJsonSchema2 as zodToJsonSchema
};
//# sourceMappingURL=@mcp-b_global.js.map
