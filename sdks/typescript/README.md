# SEENRO Core TypeScript SDK

Official TypeScript SDK for integrating applications with SEENRO Core.

Version: 0.1.0

## Requirements

- Node.js 18+
- TypeScript 5.8+ for TypeScript projects

## Installation

The package is not yet published to npm.

For local development:

    cd sdks/typescript
    npm install
    npm run build
    npm test

## Node.js

    import { SeenroClient } from "@seenro/core";

    const seenro = new SeenroClient({
      token: process.env.SEENRO_DEVELOPER_TOKEN
    });

    const projects = await seenro.listProjects();

Keep developer credentials on trusted server-side code.

## Browser

    import { SeenroBrowserClient } from "@seenro/core/browser";

    const seenro = new SeenroBrowserClient();

    const result = await seenro.loginCustomer("proj_pub_your_project_id", {
      phone_number: "+232XXXXXXXX",
      password: "your-password"
    });

The browser entry point supports public customer authentication only.

Never expose developer tokens, Storage API keys, upload tokens, or media
credentials in browser code.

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

Public customer authentication uses a separate HTTP client and does not
inherit the developer token.

## Storage

    const keys = await authenticated.listStorageKeys(projectId);
    const usage = await authenticated.getStorageUsage(projectId);

The SDK also provides storage upload, sharing, and media retrieval helpers.

### Project-wide media retrieval credentials

A project-wide media credential allows an application to retrieve media
objects using an `sma_` token.

Create and revoke these credentials only from trusted server-side code.
The developer credential supplied to `SeenroClient` must have the required
Storage permissions.

Create a project media credential:

    const mediaCredential =
      await authenticated.createProjectMediaCredential(projectId);

    console.log(mediaCredential.token);

The returned token is a secret. Store it securely. Display or deliver it
only through a secure, intentional workflow. Do not log it or expose it
in browser JavaScript.

Retrieve a media object:

    const response = await authenticated.getProjectMedia(
      projectId,
      objectId,
      mediaCredential.token
    );

    if (!response.ok) {
      throw new Error(`Media retrieval failed: ${response.status}`);
    }

    const media = await response.blob();

Optional byte-range retrieval:

    const response = await authenticated.getProjectMedia(
      projectId,
      objectId,
      mediaCredential.token,
      { range: "bytes=0-999" }
    );

Revoke the project media credential:

    await authenticated.revokeProjectMediaCredential(projectId, {});

Revocation prevents subsequent retrieval requests using that credential.

The media retrieval token is separate from the developer Storage API
credential. Media retrieval uses the `sma_` token as its Bearer credential;
it does not require a developer session.

### Private customer media

For private media protected by a customer application session:

    const response = await authenticated.getPrivateCustomerMedia(
      projectId,
      objectId,
      customerSessionToken
    );

Do not confuse customer-session media access with project-wide `sma_`
media credentials.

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

Version 0.1.0 includes initial helpers for developer authentication,
projects, records, customer authentication, storage, media retrieval,
and sharing.

Not every Core API feature has a dedicated SDK helper yet. Verify API
request contracts and permissions before production use.

## License

MIT
