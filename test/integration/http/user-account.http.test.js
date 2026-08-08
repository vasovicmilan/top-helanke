import { describe, it, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createTestApp, closeTestApp, clearTestDatabase } from "../setup/test-app.js";
import { getCsrfToken } from "../../helpers/csrf.js";
import { registerAndLogin } from "../../helpers/session.js";
import userRepo from "../../../src/repositories/user.repository.js";

describe("user account routes (HTTP)", () => {
  let app;

  before(async () => {
    app = await createTestApp();
  });

  after(async () => {
    await closeTestApp();
  });

  afterEach(async () => {
    await clearTestDatabase();
  });

  it("redirects a logged-out visitor away from the account area", async () => {
    const res = await request(app).get("/nalog");
    assert.equal(res.status, 302);
  });

  it("renders the logged-in user's profile", async () => {
    const agent = request.agent(app);
    await registerAndLogin(agent, { email: "korisnik@example.com", roleName: "user" });

    const res = await agent.get("/nalog");
    assert.equal(res.status, 200);
  });

  it("updates the user's own profile settings", async () => {
    const agent = request.agent(app);
    await registerAndLogin(agent, { email: "korisnik@example.com", roleName: "user" });

    const { token } = await getCsrfToken(agent, "/nalog/podesavanja");

    const res = await agent
      .post("/nalog/podesavanja")
      .type("form")
      .send({ CSRFToken: token, firstName: "Izmenjeno", lastName: "Prezime", phone: "0641112233" });

    assert.equal(res.status, 302);
    const user = await userRepo.findUserByEmail("korisnik@example.com");
    assert.equal(user.firstName, "Izmenjeno");
  });
});
