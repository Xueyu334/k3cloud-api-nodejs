# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a TypeScript/Node.js SDK for Kingdee K3Cloud WebAPI (`@rich-rain/k3cloud`). It provides a type-safe client for interacting with K3Cloud ERP system, including automatic session management, re-login on expiration, and comprehensive error handling.

## Development Commands

```bash
npm start       # Run src/demo.ts with ts-node
npm run dev     # Run src/appDemo.ts with ts-node
npm run build   # Compile TypeScript to dist/ (CommonJS)
```

The project uses `ts-node` for direct TypeScript execution during development.

## Code Architecture

### Entry Point
- `src/index.ts` - Main export file, re-exports from `k3cloud.ts` and `k3cloudtypes.ts`

### Core Client (`src/k3cloud.ts`)
- `K3CloudClient` - The main client class that handles:
  - **Authentication**: LoginBySign with SHA256 signature generation
  - **Session Management**: Automatic session validation and re-login
  - **HTTP Communication**: Uses axios with timeout support
  - **Error Handling**: Categorized errors (network, auth, server, request, HTTP)

Key private methods:
- `ensureLogin()` - Ensures valid session before API calls, auto-relogs if needed
- `executeRaw()` - Low-level HTTP request execution with session header injection
- `isSessionStillValid()` - Session validation via heartbeat query
- `safeStringify()` - Safe JSON serialization with error handling

Session check interval is configurable via `sessionCheckIntervalMs` (default 30s).

### Type Definitions
- `src/types/request.ts` - Request parameter interfaces (BillQueryParams, BillSaveParams, etc.)
- `src/types/response.ts` - Response interfaces and WebApiResp wrapper class
- `src/types/budget.ts` - Budget-related type definitions
- `src/k3cloudtypes.ts` - Central type export file

### Build Output
- `dist/` - Compiled JavaScript output (excluded from git)
- Demo files (`demo.ts`, `appDemo.ts`) are excluded from TypeScript compilation

## Core Feature: Session Management

**The SDK's most important feature is automatic session lifecycle management.** Users do NOT need to manually handle login/logout - the client takes care of everything.

### How It Works

1. **Initial Login**
   ```typescript
   // Option 1: Explicit login
   await client.loginBySign();

   // Option 2: Let the SDK handle it automatically
   await client.executeBillQuery(...); // Auto-login if no session
   ```

2. **Session Validation Flow**
   ```
   API Call → ensureLogin()
     ↓
   Has sessionId? → NO → loginOnce()
     ↓ YES
   shouldCheckSession()? → NO (throttled) → proceed
     ↓ YES
   isSessionStillValid()? → NO → clear session + loginOnce()
     ↓ YES
   proceed with API call
   ```

3. **Re-login on Auth Failure**
   - HTTP 401/403 errors automatically clear `sessionId` and trigger re-login
   - No manual intervention needed

4. **Concurrent Login Protection**
   - `loginPromise` prevents multiple simultaneous login attempts
   - All concurrent calls share the same login promise

### Key Implementation Details

| Component | Description |
|-----------|-------------|
| `sessionId` | Stored session ID, sent via `kdservice-sessionid` header |
| `loginPromise` | Prevents duplicate login attempts |
| `sessionCheckIntervalMs` | Throttles session validation (default: 30s) |
| `isSessionStillValid()` | Heartbeat check via `BD_Currency` query |

### Configuration

```typescript
const client = new K3CloudClient({
  // ... other config
  sessionCheckIntervalMs: 30000, // Adjust based on your needs
});
```

## Key Patterns

### Error Handling
Errors are thrown with prefixed categories:
- `[网络错误]` - Network issues (timeout, connection refused)
- `[认证错误]` - Auth failures (401/403), triggers auto-relogin
- `[服务器错误]` - Server errors (5xx)
- `[请求错误]` - Client errors (4xx except 401/403/429)
- `[限流错误]` - Rate limiting (429)

### Result Wrapping
API responses are wrapped in `WebApiResp<T>` with helper methods:
- `isSuccessfully()` - Check if operation succeeded
- `getErrorMessage()` - Extract error messages from ResponseStatus

## Configuration Notes

Required config fields (validated in constructor):
- `acctId` - Account database ID
- `userName` - Username
- `appId` - Application ID
- `appSec` - Application secret

Optional with defaults:
- `serverUrl` - Default: `https://api.kingdee.com/galaxyapi/`
- `lcId` - Language ID, default: `2052` (Simplified Chinese)
- `axiosTimeout` - Request timeout in ms, default: `60000`
- `sessionCheckIntervalMs` - Session check interval, default: `30000`

## Publishing

Package is published to Aliyun npm registry. Use `npm publish` after building.
