# SEENRO Core TypeScript SDK

Official TypeScript SDK for integrating applications with SEENRO Core.

Version: 0.1.0

## Requirements

- Node.js 18+
- TypeScript 5.8+ for TypeScript projects

## Installation

When published:

    npm install @seenro/core

For local development:

    npm install
    npm run build
    npm test

## Node.js

    import { SeenroClient } from "@seenro/core";

    const seenro = new SeenroClient({
      token: process.env.SEENRO_DEVELOPER_TOKEN
    });

    const projects = await seenro.listProjects();

## Browser

    import { SeenroBrowserClient } from "@seenro/core/browser";

    const seenro = new SeenroBrowserClient();

    const result = await seenro.loginCustomer("proj_pub_your_project_id", {
      phone_number: "+232XXXXXXXX",
      password: "your-password"
    });

The browser entry point supports public customer authentication only.
Never expose developer tokens, storage keys, upload tokens, or media credentials in browser code.

## Developer authentication

    const seenro = new SeenroClient();

    const result = await seenro.loginDeveloper({
      email: "developer@example.com",
      password: "your-password"
    });

## Projects and records

    const projects = await authenticated.listProjects();

    const records = await authenticated.listRecords(
      projectId,
      "customers"
    );

    const created = await authenticated.createRecord(
      projectId,
      "customers",
      { name: "Example Customer" }
    );

## Customer authentication

Public authentication:

    await authenticated.loginPublicCustomer("proj_pub_your_project_id", {
      phone_number: "+232XXXXXXXX",
      password: "your-password"
    });

Protected authentication:

    await authenticated.loginCustomer(projectId, {
      phone_number: "+232XXXXXXXX",
      password: "your-password"
    });

Public customer authentication uses a separate HTTP client and does not inherit the developer token.

## Storage

    const keys = await authenticated.listStorageKeys(projectId);
    const usage = await authenticated.getStorageUsage(projectId);

Storage, upload, media retrieval, and sharing helpers are also available.

## Errors

    import {
      SeenroApiError,
      SeenroNetworkError
    } from "@seenro/core";

    try {
      await authenticated.listProjects();
    } catch (error) {
      if (error instanceof SeenroApiError) {
        console.error(error.status, error.message, error.code);
      } else if (error instanceof SeenroNetworkError) {
        console.error(error.message);
      } else {
        throw error;
      }
    }

## API base URL

Default:

    https://api.seenrotech.com/api/v1

Override with the `baseUrl` client option.

## Current scope

Version 0.1.0 includes initial helpers for developer authentication, projects, records, customer authentication, storage, media retrieval, and sharing.

Not every Core API feature has a dedicated SDK helper yet. Verify API request contracts before production use.

## License

MIT
