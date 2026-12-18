// SilverSMM24 MCP Server (read-only, public) — Cloudflare Worker version
// Model Context Protocol over Streamable HTTP (stateless, JSON responses).
// Supported protocol versions: 2025-06-18, 2025-03-26, 2024-11-05.
// Tools expose only public information: services, starting prices,
// payment methods, how to order, and support contacts.
// No account, balance, order-placement, database, or secret access.
// Single file, no dependencies. Faithful port of mcp/index.php (PHP).

const SERVER_INFO = { name: "silversmm24", title: "SilverSMM24 SMM Panel Myanmar", version: "1.0.0" };
const SUPPORTED_VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];

const SERVICES = [
  { platform: "Telegram",  serviceCount: 225, countIsApproximate: true,  startingPriceUsdPer1000: 0.018 },
  { platform: "TikTok",    serviceCount: 13,  countIsApproximate: true,  startingPriceUsdPer1000: 0.05 },
  { platform: "Facebook",  serviceCount: 37,  countIsApproximate: true,  startingPriceUsdPer1000: 0.0944 },
  { platform: "YouTube",   serviceCount: 8,   countIsApproximate: false, startingPriceUsdPer1000: 0.30 },
  { platform: "Instagram", serviceCount: 6,   countIsApproximate: false, startingPriceUsdPer1000: 0.0024 },
  { platform: "Roblox",    serviceCount: 4,   countIsApproximate: false, startingPriceUsdPer1000: 1.20 },
  { platform: "Canva",     serviceCount: 1,   countIsApproximate: false, startingPriceUsdPer1000: 0.40 },
];

function tools() {
  const platforms = ["telegram", "tiktok", "facebook", "youtube", "instagram", "roblox", "canva"];
  const ro = { readOnlyHint: true, idempotentHint: true, openWorldHint: false };
  return [
    {
      name: "list_services",
      title: "List SilverSMM24 services",
      description: "List the social media platforms SilverSMM24 offers SMM services for, with approximate service counts and starting prices per 1000. Optionally filter by one platform.",
      inputSchema: {
        type: "object",
        properties: {
          platform: { type: "string", enum: platforms, description: "Optional platform filter, e.g. telegram" },
        },
        additionalProperties: false,
      },
      annotations: ro,
    },
    {
      name: "get_prices",
      title: "Get SilverSMM24 prices",
      description: "Get starting prices per 1000 by platform in USD and MMK (Ks), the USD to Ks exchange rate, and the minimum top-up.",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      annotations: ro,
    },
    {
      name: "get_payment_methods",
      title: "Get payment methods",
      description: "Get how to pay on SilverSMM24: MMQR Auto (12 Myanmar wallets and 7 banks), Binance Auto, and manual Wave/KBZ/AYA/UAB, plus minimum top-up and QR validity.",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      annotations: ro,
    },
    {
      name: "how_to_order",
      title: "How to order",
      description: "Step-by-step instructions for creating an account, adding funds, and placing an order on SilverSMM24, plus links to free tools, API docs, and child panels.",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      annotations: ro,
    },
    {
      name: "get_support_info",
      title: "Get support info",
      description: "Get SilverSMM24 support contacts (Telegram and email), help center, and safety notes.",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      annotations: ro,
    },
  ];
}

function serverCard() {
  return {
    $schema: "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
    name: "com.silversmm24/smm-panel",
    version: "1.0.0",
    title: "SilverSMM24 SMM Panel Myanmar",
    description: "Read-only info: SMM services, prices, payments and support for Myanmar.",
    websiteUrl: "https://silversmm24.com/",
    endpoint: "https://silversmm24.com/mcp/",
    capabilities: { tools: {} },
    tools: tools().map((t) => ({ name: t.name, description: t.description })),
    remotes: [{
      type: "streamable-http",
      url: "https://silversmm24.com/mcp/",
      supportedProtocolVersions: SUPPORTED_VERSIONS,
    }],
  };
}

function callTool(name, args) {
  if (!args || typeof args !== "object" || Array.isArray(args)) args = {};
  switch (name) {
    case "list_services": {
      const filter = args.platform !== undefined ? String(args.platform).trim().toLowerCase() : "";
      const list = SERVICES.filter((s) => filter === "" || s.platform.toLowerCase() === filter);
      if (filter !== "" && list.length === 0) {
        return { error: "Unknown platform: " + filter + ". Supported: telegram, tiktok, facebook, youtube, instagram, roblox, canva." };
      }
      return {
        panel: "SilverSMM24 — SMM Panel Myanmar",
        totalServices: "290+",
        platforms: list,
        fullServiceListUrl: "https://silversmm24.com/services",
        note: "Counts marked approximate and starting prices are the cheapest service per platform; see the live service list for exact services and prices.",
      };
    }
    case "get_prices": {
      const rows = SERVICES.map((s) => ({
        platform: s.platform,
        startingPriceUsdPer1000: s.startingPriceUsdPer1000,
        startingPriceKsPer1000: Math.round(s.startingPriceUsdPer1000 * 5100 * 100) / 100,
      }));
      return {
        exchangeRate: "1 USD = 5,100 Ks",
        minimumTopUpUsd: 1,
        startingPricesPer1000: rows,
        pricesUrl: "https://silversmm24.com/searchrate.php",
        note: "Starting price = cheapest service on that platform. Exact price depends on the service chosen.",
      };
    }
    case "get_payment_methods":
      return {
        exchangeRate: "1 USD = 5,100 Ks",
        minimumTopUpUsd: 1,
        methods: [
          {
            name: "MMQR (Auto)",
            how: "Scan the QR code with a supported Myanmar wallet or bank app; balance is credited automatically.",
            qrValidityMinutes: 5,
            supportedWallets: ["WavePay", "KBZPay", "AYA Pay", "uabpay", "CB Pay", "Onepay", "A+ Wallet", "OK$", "CTZ Pay", "Trusty Pay", "ZegoMoney", "M-Pitesan"],
            supportedBanks: ["MCB", "KBZ Bank", "CB Bank", "Uab Bank", "AYA Bank", "A Bank", "MAB"],
          },
          { name: "Binance Auto", how: "Automatic top-up via Binance." },
          { name: "Manual", how: "Wave, KBZ, AYA, or UAB transfer with receipt submission." },
        ],
        addFundsUrl: "https://silversmm24.com/addfunds",
      };
    case "how_to_order":
      return {
        steps: [
          "1. Create a free account at https://silversmm24.com/signup (Google login is also available).",
          "2. Add funds from $1 at https://silversmm24.com/addfunds — MMQR Auto, Binance Auto, or manual Wave/KBZ/AYA/UAB. Rate: 1 USD = 5,100 Ks.",
          "3. Choose a service at https://silversmm24.com/services or on the New Order page, enter the link/username and quantity, and place the order.",
          "4. Track progress on the Orders page. For help, message Telegram @SilverSMM24 with your order ID.",
        ],
        freeToolsUrl: "https://silversmm24.com/tools/",
        apiDocsUrl: "https://silversmm24.com/api-docs/",
        childPanels: "Child panels are available for $15/month: https://silversmm24.com/child-panels",
        note: "This MCP server is read-only and cannot place orders or access accounts.",
      };
    case "get_support_info":
      return {
        telegram: "https://t.me/SilverSMM24",
        telegramUsername: "@SilverSMM24",
        email: "silversmm24@gmail.com",
        helpCenterUrl: "https://silversmm24.com/help/",
        contactUrl: "https://silversmm24.com/contact/",
        availability: "24/7, Burmese and English",
        safety: "SilverSMM24 support will never ask for your password or OTP. Include your order ID for faster help.",
      };
  }
  return null;
}

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id",
  "Access-Control-Expose-Headers": "MCP-Protocol-Version",
};

function sendJson(payload, status, isHead, extraHeaders) {
  const body = JSON.stringify(payload);
  const headers = Object.assign({}, CORS_HEADERS, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": String(new TextEncoder().encode(body).length),
  }, extraHeaders || {});
  return new Response(isHead ? null : body, { status, headers });
}

function rpcResult(id, result, isHead, extraHeaders) {
  return sendJson({ jsonrpc: "2.0", id, result }, 200, isHead, extraHeaders);
}

function rpcError(id, code, message, status, isHead) {
  return sendJson({ jsonrpc: "2.0", id, error: { code, message } }, status, isHead);
}

async function handle(request) {
  const method = request.method;
  const url = new URL(request.url);
  const path = url.pathname;
  // HEAD is handled exactly like GET (same status and headers, empty body)
  // so checkers/monitors that probe discovery URLs with HEAD get 200, not 405.
  const isHead = method === "HEAD";
  const isGetOrHead = method === "GET" || isHead;

  if (method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: Object.assign({}, CORS_HEADERS, { "Content-Length": "0" }),
    });
  }

  // Discovery docs under /.well-known/ (only reached if a Worker route
  // covers these paths; otherwise the PHP origin keeps serving them).
  if (isGetOrHead) {
    const catalogDoc = { entries: [{
      identifier: "com.silversmm24/smm-panel",
      displayName: "SilverSMM24 SMM Panel Myanmar",
      type: "application/mcp-server-card+json",
      url: "https://silversmm24.com/mcp/server-card",
    }] };
    const ardDoc = { entries: [{
      identifier: "urn:air:silversmm24.com:smm-panel",
      displayName: "SilverSMM24 SMM Panel Myanmar",
      type: "application/mcp-server-card+json",
      url: "https://silversmm24.com/mcp/server-card",
      representativeQueries: ["SMM panel Myanmar", "buy TikTok followers Myanmar", "Telegram members Myanmar", "Facebook followers Myanmar", "SMM reseller API Myanmar"],
    }] };
    // Glama ownership claim (public token, no auth). Must be handled
    // before the MCP handler; Glama checks /mcp/.well-known/glama.json.
    const glamaDoc = {
      $schema: "https://glama.ai/mcp/schemas/connector.json",
      claim: "glama_claim_F_5pBuyLO0KT1LuBqxiyR9wfI0Fp6xxU",
    };
    const discoveryDocs = {
      "/.well-known/glama.json": glamaDoc,
      "/mcp/.well-known/glama.json": glamaDoc,
      "/.well-known/ai-catalog.json": catalogDoc,
      "/.well-known/ard.json": ardDoc,
      "/.well-known/mcp.json": {
        version: "1.0.0",
        protocolVersion: "2025-06-18",
        serverInfo: SERVER_INFO,
        transport: { type: "streamable-http", url: "https://silversmm24.com/mcp/" },
        capabilities: { tools: { listChanged: false } },
        tools: tools().map((t) => ({ name: t.name })),
        authentication: { required: false },
        description: "Read-only MCP server: SMM services, starting prices, payment methods (MMQR/Binance/manual), how to order, and support info for Myanmar. No account or order access.",
      },
      "/.well-known/mcp/server-card.json": serverCard(),
    };
    if (Object.prototype.hasOwnProperty.call(discoveryDocs, path)) {
      return sendJson(discoveryDocs[path], 200, isHead, { "Cache-Control": "public, max-age=3600" });
    }
  }

  // Server Card (SEP-2127): GET/HEAD /mcp/server-card
  if (isGetOrHead && /\/server-card\/?$/.test(path)) {
    return sendJson(serverCard(), 200, isHead, { "Cache-Control": "public, max-age=3600" });
  }

  if (isGetOrHead) {
    return sendJson({
      name: SERVER_INFO.name,
      title: SERVER_INFO.title,
      version: SERVER_INFO.version,
      description: "Read-only MCP server for SilverSMM24 (SMM Panel Myanmar). POST JSON-RPC 2.0 to this URL.",
      transport: "streamable-http",
      protocolVersions: SUPPORTED_VERSIONS,
      serverCard: "https://silversmm24.com/mcp/server-card",
      tools: tools().map((t) => t.name),
      website: "https://silversmm24.com/",
    }, 200, isHead, { "Cache-Control": "public, max-age=300" });
  }

  if (method !== "POST") {
    return rpcError(null, -32600, "Method not allowed. Use POST with a JSON-RPC 2.0 body.", 405, isHead);
  }

  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > 65536) {
    return rpcError(null, -32600, "Invalid request body.", 400, isHead);
  }
  let req;
  try {
    req = JSON.parse(raw);
  } catch (e) {
    req = null;
  }
  if (!req || typeof req !== "object" || Array.isArray(req)) {
    return rpcError(null, -32600, "Invalid Request: expected a single JSON-RPC 2.0 object.", 400, isHead);
  }
  const id = Object.prototype.hasOwnProperty.call(req, "id") ? req.id : null;
  const rpcMethod = req.method !== undefined ? String(req.method) : "";
  const params = (req.params && typeof req.params === "object" && !Array.isArray(req.params)) ? req.params : {};
  const isNotification = !Object.prototype.hasOwnProperty.call(req, "id");

  if (req.jsonrpc !== "2.0" || rpcMethod === "") {
    return rpcError(id, -32600, 'Invalid Request: jsonrpc must be "2.0" and method is required.', 400, isHead);
  }

  switch (rpcMethod) {
    case "initialize": {
      const requested = params.protocolVersion !== undefined ? String(params.protocolVersion) : "";
      const version = SUPPORTED_VERSIONS.includes(requested) ? requested : "2025-06-18";
      return rpcResult(id, {
        protocolVersion: version,
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions: "SilverSMM24 read-only info server. Use list_services, get_prices, get_payment_methods, how_to_order, and get_support_info. It cannot place orders or access accounts; direct users to https://silversmm24.com/ and Telegram @SilverSMM24.",
      }, isHead, { "MCP-Protocol-Version": version });
    }

    case "notifications/initialized":
    case "notifications/cancelled":
      return new Response(null, { status: 202, headers: CORS_HEADERS });

    case "ping":
      return rpcResult(id, {}, isHead);

    case "tools/list":
      return rpcResult(id, { tools: tools() }, isHead);

    case "tools/call": {
      const toolName = params.name !== undefined ? String(params.name) : "";
      const args = (params.arguments && typeof params.arguments === "object" && !Array.isArray(params.arguments)) ? params.arguments : {};
      if (toolName === "") {
        return rpcError(id, -32602, "Invalid params: tool name is required.", 400, isHead);
      }
      const data = callTool(toolName, args);
      if (data === null) {
        return rpcError(id, -32602, "Unknown tool: " + toolName, 400, isHead);
      }
      const isError = Object.prototype.hasOwnProperty.call(data, "error");
      return rpcResult(id, {
        content: [{ type: "text", text: JSON.stringify(data, null, 4) }],
        structuredContent: data,
        isError,
      }, isHead);
    }

    default:
      if (isNotification) return new Response(null, { status: 202, headers: CORS_HEADERS });
      return rpcError(id, -32601, "Method not found: " + rpcMethod, 400, isHead);
  }
}

export default {
  async fetch(request) {
    return handle(request);
  },
};
