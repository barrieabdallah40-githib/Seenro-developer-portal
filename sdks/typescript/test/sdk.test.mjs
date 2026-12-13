import test from "node:test";
import assert from "node:assert/strict";
import { SeenroClient, SeenroApiError } from "../dist/node.js";

function mockFetch(handler) {
  return async (url, init = {}) => {
    return handler(new URL(url), init);
  };
}

test("developer token is sent as Bearer and project list path is correct", async () => {
  let captured;

  const client = new SeenroClient({
    token: "dev_test_token",
    fetch: mockFetch((url, init) => {
      captured = { url, init };
      return new Response(JSON.stringify([]), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    })
  });

  await client.listProjects();

  assert.equal(captured.url.pathname, "/api/v1/developer/projects");
  assert.equal(
    new Headers(captured.init.headers).get("Authorization"),
    "Bearer dev_test_token"
  );
});

test("API errors preserve status and server message", async () => {
  const client = new SeenroClient({
    fetch: mockFetch(() => new Response(
      JSON.stringify({ message: "Invalid credentials", code: "AUTH_FAILED" }),
      { status: 401 }
    ))
  });

  await assert.rejects(
    () => client.loginDeveloper({ email: "test@example.com", password: "bad" }),
    (error) => {
      assert.ok(error instanceof SeenroApiError);
      assert.equal(error.status, 401);
      assert.equal(error.message, "Invalid credentials");
      assert.equal(error.code, "AUTH_FAILED");
      return true;
    }
  );
});

test("204 responses resolve to undefined", async () => {
  const client = new SeenroClient({
    fetch: mockFetch(() => new Response(null, { status: 204 }))
  });

  const result = await client.logoutDeveloper();
  assert.equal(result, undefined);
});

test("public customer authentication does not inherit developer credential", async () => {
  let captured;

  const client = new SeenroClient({
    token: "dev_secret_token",
    fetch: mockFetch((url, init) => {
      captured = { url, init };
      return new Response(JSON.stringify({ access_token: "customer_token" }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    })
  });

  await client.loginPublicCustomer("proj_pub_test", {
    phone_number: "+23200000000",
    password: "example"
  });

  assert.equal(
    captured.url.pathname,
    "/api/v1/public/projects/proj_pub_test/auth/login"
  );

  assert.equal(
    new Headers(captured.init.headers).get("Authorization"),
    null
  );
});

test("protected customer authentication uses developer API credential", async () => {
  let captured;

  const client = new SeenroClient({
    token: "dev_test_token",
    fetch: mockFetch((url, init) => {
      captured = { url, init };
      return new Response(JSON.stringify({ access_token: "customer_token" }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    })
  });

  await client.loginCustomer(42, {
    phone_number: "+23200000000",
    password: "example"
  });

  assert.equal(
    captured.url.pathname,
    "/api/v1/projects/42/auth/login"
  );

  assert.equal(
    new Headers(captured.init.headers).get("Authorization"),
    "Bearer dev_test_token"
  );
});

test("direct storage upload uses storage key and sends raw binary with filename", async () => {
  let captured;

  const client = new SeenroClient({
    token: "dev_test_token",
    fetch: mockFetch((url, init) => {
      captured = { url, init };
      return new Response(JSON.stringify({ id: "obj_test" }), {
        status: 201,
        headers: { "Content-Type": "application/json" }
      });
    })
  });

  const file = new Blob(["hello storage"], { type: "text/plain" });

  await client.uploadStorageObject(
    42,
    "st_live_storage_secret",
    file,
    "hello.txt",
    "text/plain"
  );

  assert.equal(captured.url.pathname, "/api/v1/projects/42/storage/objects");

  const headers = new Headers(captured.init.headers);
  assert.equal(headers.get("Authorization"), "Bearer st_live_storage_secret");
  assert.equal(headers.get("X-Filename"), "hello.txt");
  assert.equal(headers.get("Content-Type"), "text/plain");
  assert.ok(captured.init.body instanceof Blob);
  assert.equal(await captured.init.body.text(), "hello storage");
});

test("authorized storage upload uses temporary token without developer credential", async () => {
  let captured;

  const client = new SeenroClient({
    token: "dev_test_token",
    fetch: mockFetch((url, init) => {
      captured = { url, init };
      return new Response(JSON.stringify({ id: "obj_upload" }), {
        status: 201,
        headers: { "Content-Type": "application/json" }
      });
    })
  });

  await client.uploadAuthorizedObject(
    "stu_live_temporary_secret",
    new Blob(["temporary upload"]),
    "temporary.txt",
    "text/plain"
  );

  assert.equal(captured.url.pathname, "/api/v1/storage/uploads");
  assert.equal(captured.init.method, "PUT");

  const headers = new Headers(captured.init.headers);
  assert.equal(headers.get("Authorization"), "Bearer stu_live_temporary_secret");
  assert.equal(headers.get("X-Filename"), "temporary.txt");
  assert.equal(headers.get("Content-Type"), "text/plain");
  assert.equal(await captured.init.body.text(), "temporary upload");
});

test("project media credentials can be created and revoked", async () => {
  const captured = [];

  const client = new SeenroClient({
    token: "dev_test_token",
    fetch: mockFetch((url, init) => {
      captured.push({ url, init });
      return new Response(JSON.stringify({
        token_id: 12,
        project_id: 42,
        token: "sma_test_secret",
        authorization_scheme: "Bearer",
        retrieval_path_template: "/storage/media/42/{object_id}",
        expires_at: null,
        message: "Media credential created"
      }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    })
  });

  const created = await client.createProjectMediaCredential(42);

  assert.equal(created.token, "sma_test_secret");
  assert.equal(captured[0].url.pathname,
    "/api/v1/projects/42/storage/media-access");
  assert.equal(captured[0].init.method, "POST");

  await client.revokeProjectMediaCredential(42, {});

  assert.equal(captured[1].url.pathname,
    "/api/v1/projects/42/storage/media-access");
  assert.equal(captured[1].init.method, "DELETE");
});

test("project media retrieval uses media credential without developer credential", async () => {
  let captured;

  const client = new SeenroClient({
    token: "dev_test_token",
    fetch: mockFetch((url, init) => {
      captured = { url, init };
      return new Response("media bytes", { status: 200 });
    })
  });

  const response = await client.getProjectMedia(
    42,
    "obj_123",
    "sma_test_secret",
    { range: "bytes=0-99" }
  );

  assert.equal(response.status, 200);
  assert.equal(
    captured.url.pathname,
    "/api/v1/storage/media/42/obj_123"
  );

  const headers = new Headers(captured.init.headers);
  assert.equal(headers.get("Authorization"), "Bearer sma_test_secret");
  assert.equal(headers.get("Range"), "bytes=0-99");
});

test("private customer media uses customer session without developer credential", async () => {
  let captured;

  const client = new SeenroClient({
    token: "dev_test_token",
    fetch: mockFetch((url, init) => {
      captured = { url, init };
      return new Response("private media", { status: 200 });
    })
  });

  await client.getPrivateCustomerMedia(
    42,
    "obj_456",
    "customer_session_token"
  );

  assert.equal(
    captured.url.pathname,
    "/api/v1/projects/42/storage/media/obj_456"
  );

  assert.equal(
    new Headers(captured.init.headers).get("Authorization"),
    "Bearer customer_session_token"
  );
});

test("shared and public page media retrieval do not send developer credentials", async () => {
  const captured = [];

  const client = new SeenroClient({
    token: "dev_test_token",
    fetch: mockFetch((url, init) => {
      captured.push({ url, init });
      return new Response("public media", { status: 200 });
    })
  });

  await client.getSharedMedia("share_token");
  await client.getPublicPageMedia(42, "homepage", "obj_789");

  assert.equal(
    captured[0].url.pathname,
    "/api/v1/storage/shared/share_token"
  );

  assert.equal(
    captured[1].url.pathname,
    "/api/v1/storage/public/42/homepage/obj_789"
  );

  for (const request of captured) {
    assert.equal(
      new Headers(request.init.headers).get("Authorization"),
      null
    );
  }
});
