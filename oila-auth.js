const APP_ORIGIN = "https://root7177-spec.github.io";
const MAX_AUTH_AGE = 3600;
// Official Telegram production Ed25519 public key.
const TELEGRAM_PUBLIC_KEY = "e7bf03a2fa4602af4580703d88dda5bb59f32ed8b02a56c187fe7d34caed242d";
const encoder = new TextEncoder();

function json(data, status = 200, cors = false) {
    const headers = { "Cache-Control": "no-store" };
    if (cors) {
        headers["Access-Control-Allow-Origin"] = APP_ORIGIN;
        headers["Vary"] = "Origin";
    }
    return Response.json(data, { status, headers });
}

function equal(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) {
        diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return diff === 0;
}

function rejectAuth(reason) {
    console.warn("OILA_AUTH: " + reason);
    return null;
}

function hexBytes(hex) {
    return Uint8Array.from(hex.match(/../g), x => parseInt(x, 16));
}

function dataCheckString(fields, excluded = []) {
    return Array.from(fields)
        .filter(([key]) => !excluded.includes(key))
        .sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
        .map(([key, value]) => key + "=" + value)
        .join("\n");
}

// Telegram's independently authenticated Ed25519 signature.
// Bot identity comes exclusively from our server-side token.
async function verifyEd25519(fields, token) {
    const botId = /^(\d+):/.exec(token)?.[1];
    const value = fields.get("signature");
    if (!botId) return "invalid_configured_bot_id";
    if (!value) return "signature_missing";
    if (!/^[A-Za-z0-9_-]{86}(?:==)?$/.test(value)) return "invalid_signature_format";

    try {
        const base64 = value.replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "") + "==";
        const signature = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
        if (signature.length !== 64) return "invalid_signature_format";

        const publicKey = await crypto.subtle.importKey(
            "raw", hexBytes(TELEGRAM_PUBLIC_KEY), { name: "Ed25519" }, false, ["verify"]
        );

        const checkString = botId + ":WebAppData\n" +
            dataCheckString(fields, ["hash", "signature"]);

        const verified = await crypto.subtle.verify(
            { name: "Ed25519" }, publicKey, signature, encoder.encode(checkString)
        );
        return verified ? "verified" : "signature_mismatch";
    } catch {
        return "verification_exception";
    }
}

async function validateTelegram(initData, token) {
    if (typeof initData !== "string" || !initData || initData.length > 16000) {
        return rejectAuth("missing_or_large_init_data");
    }
    if (typeof token !== "string" || !token.trim()) return rejectAuth("missing_bot_token");
    token = token.trim();

    const fields = new URLSearchParams(initData);
    const hash = fields.get("hash");
    if (!hash || !/^[a-f0-9]{64}$/i.test(hash)) return rejectAuth("invalid_hash_format");

    const seen = new Set();
    for (const [key, value] of fields) {
        if (seen.has(key) || !/^[a-zA-Z0-9_]+$/.test(key) ||
            /[\r\n]/.test(value)) return rejectAuth("invalid_fields");
        seen.add(key);
    }

    const rawDate = fields.get("auth_date");
    if (!rawDate || !/^\d+$/.test(rawDate)) return rejectAuth("invalid_auth_date");
    const date = Number(rawDate);
    const age = Math.floor(Date.now() / 1000) - date;
    if (!Number.isSafeInteger(date)) return rejectAuth("invalid_auth_date");
    if (age < -60) return rejectAuth("future_auth_date");
    if (age > MAX_AUTH_AGE) return rejectAuth("expired_auth_date");

    const checkString = dataCheckString(fields, ["hash"]);

    const algorithm = { name: "HMAC", hash: "SHA-256" };
    const baseKey = await crypto.subtle.importKey(
        "raw", encoder.encode("WebAppData"), algorithm, false, ["sign"]
    );
    const secret = await crypto.subtle.sign("HMAC", baseKey, encoder.encode(token));
    const verifyKey = await crypto.subtle.importKey(
        "raw", secret, algorithm, false, ["verify"]
    );
    const signature = hexBytes(hash);
    const valid = await crypto.subtle.verify(
        "HMAC", verifyKey, signature, encoder.encode(checkString)
    );
    let verifiedBy = "hmac";
    if (!valid) {
        const result = await verifyEd25519(fields, token);
        if (result !== "verified") {
            return rejectAuth("hmac_mismatch_ed25519_" + result);
        }
        verifiedBy = "ed25519";
    }

    let user;
    try {
        user = JSON.parse(fields.get("user") || "null");
    } catch {
        return rejectAuth("invalid_user_json");
    }
    if (!user || !Number.isSafeInteger(user.id) || user.id <= 0 || user.is_bot) {
        return rejectAuth("invalid_user");
    }
    console.info("OILA_AUTH: verified_" + verifiedBy);
    return { user, startParam: fields.get("start_param") || "" };
}

// Phase 1: only explicitly named test groups may be activated.
// Never store family names, phone numbers, photos or individual Telegram IDs in this phase.
function isTestTitle(title) {
    return typeof title === "string" && /^Oila TEST(?: [1-9][0-9]?)?$/i.test(title.trim());
}

function isGroupId(id) {
    return Number.isSafeInteger(id) && id < 0;
}

function botId(env) {
    const id = Number(/^(\d+):/.exec((env.TELEGRAM_BOT_TOKEN || "").trim())?.[1]);
    if (!Number.isSafeInteger(id) || id <= 0) throw new Error("bot_configuration");
    return id;
}

function base64url(bytes) {
    return btoa(String.fromCharCode(...bytes))
        .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64url(value) {
    const encoded = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = encoded + "=".repeat((4 - encoded.length % 4) % 4);
    return Uint8Array.from(atob(padded), c => c.charCodeAt(0));
}

async function groupSigningKey(env) {
    const secret = env.GROUP_LINK_SECRET || "";
    if (!/^[a-f0-9]{64}$/i.test(secret)) throw new Error("group_secret_configuration");
    return crypto.subtle.importKey(
        "raw", hexBytes(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]
    );
}

async function createGroupLink(chatId, env) {
    if (!isGroupId(chatId)) throw new Error("invalid_group");
    const key = await groupSigningKey(env);
    const signature = await crypto.subtle.sign(
        "HMAC", key, encoder.encode("oila-group-v1:" + chatId)
    );
    return "g1_" + (-chatId) + "_" + base64url(new Uint8Array(signature));
}

async function groupIdFromLink(value, env) {
    if (typeof value !== "string") return null;
    const match = /^g1_([1-9][0-9]{0,15})_([A-Za-z0-9_-]{43})$/.exec(value);
    if (!match) return null;
    const chatId = -Number(match[1]);
    if (!isGroupId(chatId) || String(-chatId) !== match[1]) return null;
    const signature = fromBase64url(match[2]);
    if (signature.length !== 32 || base64url(signature) !== match[2]) return null;
    const key = await groupSigningKey(env);
    const verified = await crypto.subtle.verify(
        "HMAC", key, signature, encoder.encode("oila-group-v1:" + chatId)
    );
    return verified ? chatId : null;
}

async function telegram(env, method, payload) {
    const response = await fetch(
        "https://api.telegram.org/bot" + env.TELEGRAM_BOT_TOKEN.trim() + "/" + method,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
            redirect: "error"
        }
    );
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error("telegram_request_failed");
    return result.result;
}

async function db(env, query = "", options = {}, table = "oila_groups") {
    if (!["oila_groups", "oila_group_members", "oila_people", "oila_people_private",
        "oila_relationships","oila_profile_claims"].includes(table)) throw new Error("database_table");
    const base = (env.SUPABASE_URL || "").replace(/\/+$/, "");
    if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(base) || !env.SUPABASE_SECRET_KEY) {
        throw new Error("database_configuration");
    }
    const response = await fetch(base + "/rest/v1/" + table + query, {
        ...options,
        redirect: "error",
        headers: {
            apikey: env.SUPABASE_SECRET_KEY,
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });
    if (!response.ok) throw new Error("database_request_failed");
    return response;
}

async function getGroupRow(chatId, env) {
    if (!isGroupId(chatId)) throw new Error("invalid_group");
    const query = "?select=chat_id,group_name,is_active&chat_id=eq." + chatId + "&limit=1";
    const response = await db(env, query);
    const rows = await response.json();
    if (!Array.isArray(rows) || rows.length > 1) throw new Error("database_response");
    return rows[0] || null;
}

async function ensureTestGroup(chatId, title, env) {
    if (!isGroupId(chatId) || !isTestTitle(title)) throw new Error("test_group_only");
    let row = await getGroupRow(chatId, env);
    if (!row) {
        await db(env, "?on_conflict=chat_id", {
            method: "POST",
            headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
            body: JSON.stringify({ chat_id: chatId, group_name: title.trim() })
        });
        row = await getGroupRow(chatId, env);
    }
    return row?.is_active === true;
}

function isMember(member) {
    return ["creator", "administrator", "member"].includes(member?.status) ||
        (member?.status === "restricted" && member.is_member === true);
}

function groupDenied(reason) {
    console.warn("OILA_GROUP: " + reason);
    return { group: null, group_error: "access_denied" };
}

// Return the verified context for use *on the server only*. Do not accept
// any group ID, caller ID or caller role supplied separately by the browser.
async function checkGroupContext(identity, env, includeMembership=false) {
    if (!identity.startParam) return { group: null };
    try {
        const chatId = await groupIdFromLink(identity.startParam, env);
        if (chatId === null) return groupDenied("invalid_link");
        // Independent read-only checks can run concurrently after the
        // signed group link is verified. All four must pass before any
        // participant is enrolled or profile data is read.
        const started = Date.now();
        const [bot, member, chat, row, membership] = await Promise.all([
            telegram(env, "getChatMember", { chat_id: chatId, user_id: botId(env) }),
            telegram(env, "getChatMember", { chat_id: chatId, user_id: identity.user.id }),
            telegram(env, "getChat", { chat_id: chatId }),
            getGroupRow(chatId, env),
            includeMembership ? readMembership(chatId, identity.user.id, env) : null
        ]);
        if (bot?.status !== "administrator") return groupDenied("bot_not_admin");
        if (!isMember(member) || member?.user?.id !== identity.user.id ||
            member.user.is_bot === true) return groupDenied("not_member");
        if (chat?.id !== chatId || !["group", "supergroup"].includes(chat.type) ||
            !isTestTitle(chat.title)) return groupDenied("test_group_only");
        // Do not cache or bypass checks. Failure still denies access.
        console.info("OILA_PERF: group_check_ms=" + (Date.now() - started));
        if (!row || Number(row.chat_id) !== chatId || row.is_active !== true) {
            return groupDenied("group_inactive_or_missing");
        }
        return { membership, context: { chatId, title: chat.title, member, actorId: identity.user.id } };
    } catch {
        console.warn("OILA_GROUP: verification_failed");
        return { group: null, group_error: "unavailable" };
    }
}

function isUserId(id) {
    return Number.isSafeInteger(id) && id > 0;
}

const MEMBER_COLUMNS = "chat_id,telegram_user_id,role,is_active";
function membershipFilter(chatId, userId) {
    if (!isGroupId(chatId) || !isUserId(userId)) throw new Error("invalid_member_id");
    return "chat_id=eq." + chatId + "&telegram_user_id=eq." + userId;
}

function validMembership(row, chatId, userId) {
    return row && Number(row.chat_id) === chatId && Number(row.telegram_user_id) === userId &&
        ["owner", "admin", "member"].includes(row.role) && typeof row.is_active === "boolean";
}

async function readMembership(chatId, userId, env) {
    const res = await db(env, "?select=" + MEMBER_COLUMNS + "&" +
        membershipFilter(chatId, userId) + "&limit=2", {}, "oila_group_members");
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length > 1 ||
        (rows.length && !validMembership(rows[0], chatId, userId))) {
        throw new Error("invalid_member_response");
    }
    return rows[0] || null;
}

// Opening a signed test-group link enrolls a verified test participant.
// Store only the group and Telegram account IDs and the access role;
// never overwrite a role on repeated sign-in. Ownership is always live.
async function enrollTestMember(context, env) {
    const { chatId, actorId } = context;
    let row = await readMembership(chatId, actorId, env);
    if (!row) {
        await db(env, "?on_conflict=chat_id,telegram_user_id", {
            method: "POST",
            headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
            body: JSON.stringify({ chat_id: chatId, telegram_user_id: actorId, role: "member" })
        }, "oila_group_members");
        row = await readMembership(chatId, actorId, env);
    }
    if (!row) throw new Error("membership_missing");
    return row;
}

async function resolveGroup(identity, env) {
    const result = await checkGroupContext(identity, env);
    if (!result.context) return result;
    const context = result.context;
    try {
        const owner = context.member.status === "creator";
        // The creator is determined by Telegram, never a stored 'owner' role.
        const row = await enrollTestMember(context, env);
        if (!owner && !row.is_active) return groupDenied("member_inactive");
        const role = owner ? "owner" : row.role === "admin" ? "admin" : "member";
        console.info("OILA_GROUP: verified");
        return { group: { name: context.title, role } };
    } catch {
        console.warn("OILA_GROUP: membership_failed");
        return { group: null, group_error: "unavailable" };
    }
}

const MEMBER_PAGE_SIZE = 12;

// List only accounts which opened this particular verified test group.
// Telegram names are obtained live and returned only to the group's creator;
// never store names, usernames, family information or photos in this phase.
async function listMembers(context, cursor, env) {
    if (cursor !== 0 && !isUserId(cursor)) return json({ ok: false, error: "invalid_cursor" }, 400, true);
    const chatId = context.chatId;
    const query = "?select=" + MEMBER_COLUMNS + "&chat_id=eq." + chatId +
        "&telegram_user_id=gt." + cursor + "&order=telegram_user_id.asc&limit=" + (MEMBER_PAGE_SIZE + 1);
    const res = await db(env, query, {}, "oila_group_members");
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length > MEMBER_PAGE_SIZE + 1 ||
        rows.some(row => !isUserId(Number(row?.telegram_user_id)) ||
            !validMembership(row, chatId, Number(row.telegram_user_id)))) {
        throw new Error("invalid_member_list");
    }
    const page = rows.slice(0, MEMBER_PAGE_SIZE);
    const members = await Promise.all(page.map(async row => {
        const id = Number(row.telegram_user_id);
        if (id === context.actorId || (context.member.status!=="creator" && row.role!=="member")) return null;
        try {
            const live = await telegram(env, "getChatMember", { chat_id: chatId, user_id: id });
            if (live?.user?.id !== id || live.user.is_bot === true || live.status === "creator") return null;
            const joined = isMember(live);
            if (!joined && row.role !== "admin" && context.member.status!=="creator") return null;
            return {
                id,
                name: joined ? [live.user.first_name, live.user.last_name].filter(x => typeof x === "string" && x).join(" ").slice(0, 140) : "",
                role: row.role === "admin" ? "admin" : "member",
                active:row.is_active, joined, departed:["left","kicked"].includes(live.status), eligible: joined && row.is_active === true
            };
        } catch {
            // Failed Telegram checks must not permit an assignment.
            return row.role === "admin" ? { id, name: "", role: "admin", eligible: false } : null;
        }
    }));
    return json({
        ok: true,
        members: members.filter(Boolean),
        nextCursor: rows.length > MEMBER_PAGE_SIZE ? Number(page.at(-1).telegram_user_id) : null
    }, 200, true);
}

async function changeMemberRole(context, targetId, role, env) {
    const chatId = context.chatId;
    if (!isUserId(targetId) || targetId === context.actorId || targetId === botId(env) ||
        !["admin", "member"].includes(role)) return json({ ok: false, error: "invalid_target" }, 400, true);
    const row = await readMembership(chatId, targetId, env);
    if (!row) return json({ ok: false, error: "member_not_found" }, 404, true);
    if (role === "admin") {
        if (!row.is_active) return json({ ok: false, error: "member_inactive" }, 403, true);
        const live = await telegram(env, "getChatMember", { chat_id: chatId, user_id: targetId });
        if (!isMember(live) || live?.user?.id !== targetId || live.user.is_bot === true ||
            live.status === "creator") return json({ ok: false, error: "target_not_eligible" }, 403, true);
    }
    // Recheck owner immediately before the update. Revoke also works for a
    // departed or inactive user, but never updates the actor's own row.
    const owner = await telegram(env, "getChatMember", { chat_id: chatId, user_id: context.actorId });
    if (owner?.status !== "creator" || owner?.user?.id !== context.actorId) {
        return json({ ok: false, error: "owner_required" }, 403, true);
    }
    const group = await getGroupRow(chatId, env);
    if (!group || Number(group.chat_id) !== chatId || group.is_active !== true) {
        return json({ ok: false, error: "group_inactive" }, 403, true);
    }
    const query = "?select=" + MEMBER_COLUMNS + "&" + membershipFilter(chatId, targetId) +
        (role === "admin" ? "&is_active=eq.true" : "");
    const res = await db(env, query, {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({ role })
    }, "oila_group_members");
    const updated = await res.json();
    if (!Array.isArray(updated) || updated.length !== 1 ||
        !validMembership(updated[0], chatId, targetId) || updated[0].role !== role) {
        return json({ ok: false, error: "update_failed" }, 409, true);
    }
    console.info("OILA_ADMIN: role_updated");
    return json({ ok: true, role }, 200, true);
}

async function setMemberAccess(context,body,env) {
    const {actorId,chatId}=context;
    const {targetId,active}=body;
    const reject=(error,status=403)=>json({ok:false,error},status,true);
    if(!isUserId(targetId) || targetId===actorId || targetId===botId(env) ||
       typeof active!=="boolean")return reject("invalid_target",400);
    const [actor,target,actorRow,targetRow,group]=await Promise.all([
        telegram(env,"getChatMember",{chat_id:chatId,user_id:actorId}),
        telegram(env,"getChatMember",{chat_id:chatId,user_id:targetId}),
        readMembership(chatId,actorId,env),readMembership(chatId,targetId,env),getGroupRow(chatId,env)
    ]);
    if(!group?.is_active || Number(group.chat_id)!==chatId ||
       actor?.user?.id!==actorId || actor.user.is_bot!==false || !isMember(actor) ||
       target?.user?.id!==targetId || target.user.is_bot!==false || target.status==="creator" ||
       (!isMember(target) && (active || context.member.status!=="creator" || !["left","kicked"].includes(target.status))) ||
       !targetRow)return reject("access_denied");
    const owner=actor.status==="creator" && context.member.status==="creator";
    if(!owner && (active || !actorRow?.is_active || actorRow.role!=="admin" ||
       targetRow.role!=="member"))return reject("owner_required");
    if(targetRow.is_active===active)return reject("refresh_required",409);
    const query="?select="+MEMBER_COLUMNS+"&"+membershipFilter(chatId,targetId)+
        "&role=eq."+targetRow.role+"&is_active=eq."+(!active);
    const rows=await (await db(env,query,{method:"PATCH",headers:{Prefer:"return=representation"},
        body:JSON.stringify({is_active:active})},"oila_group_members")).json();
    if(!Array.isArray(rows)||rows.length!==1||!validMembership(rows[0],chatId,targetId)||
        rows[0].is_active!==active)return reject("refresh_required",409);
    return json({ok:true,active},200,true);
}

async function adminApi(identity, body, path, env) {
    const result = await checkGroupContext(identity, env);
    if (!result.context) return json({ ok: false, error: result.group_error || "group_required" },
        result.group_error === "unavailable" ? 503 : 403, true);
    const context = result.context;
    try {
        if(context.member.status!=="creator"){
            const actor=await readMembership(context.chatId,context.actorId,env);
            if(!actor?.is_active)return json({ok:false,error:"member_inactive"},403,true);
            if(actor.role!=="admin" || path==="/api/admin/role" ||
               (path==="/api/admin/access" && body.active!==false))
                return json({ok:false,error:"owner_required"},403,true);
        }
        if(path==="/api/admin/access")return await setMemberAccess(context,body,env);
        if (path === "/api/admin/list") return await listMembers(context, body.cursor ?? 0, env);
        if (path === "/api/admin/role") return await changeMemberRole(context, body.targetId, body.role, env);
    } catch {
        console.warn("OILA_ADMIN: request_failed");
        return json({ ok: false, error: "unavailable" }, 503, true);
    }
    return json({ ok: false, error: "not_found" }, 404, true);
}

// Registration phase: self profile only, in verified test groups.
// Synthetic profiles, test photos and artificial telephone values only.
const SELF_COLUMNS = "created_by,chat_id,telegram_user_id,person_id,surname,first_name,patronymic,gender,birth_date,status,photo_path";
const SELF_FIELDS = ["surname", "first_name", "patronymic", "gender", "birth_date"];

function cleanPersonName(value, optional = false) {
    if (optional && (value === null || value === undefined || value === "")) return null;
    if (typeof value !== "string" || value.length > 160) throw new Error("invalid_name");
    const name = value.normalize("NFC").trim().replace(/ +/g, " ");
    if (optional && name === "") return null;
    if (!name || name.length > 100 || !/^[\p{L}\p{M}][\p{L}\p{M} .’‘ʻʼ'\-]*$/u.test(name)) {
        throw new Error("invalid_name");
    }
    return name;
}

function isTestPersonName(name) {
    // Explicit fictitious marker, accepted in Latin and Cyrillic.
    return /^(?:sinov|test|синов|тест)/iu.test(name);
}

function validBirthDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return false;
    const date = new Date(value + "T00:00:00.000Z");
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) return false;
    const today = new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10);
    return value <= today;
}

function checkedTestProfile(person) {
    if (!person || typeof person !== "object" || Array.isArray(person) ||
        Object.keys(person).some(key => !SELF_FIELDS.includes(key))) {
        return { error: "invalid_profile" };
    }
    let surname, first_name, patronymic;
    try {
        surname = cleanPersonName(person.surname);
        first_name = cleanPersonName(person.first_name);
        patronymic = cleanPersonName(person.patronymic, true);
    } catch {
        return { error: "invalid_name" };
    }
    if (!isTestPersonName(surname) || !isTestPersonName(first_name) ||
        (patronymic && !isTestPersonName(patronymic))) {
        return { error: "test_data_only" };
    }
    if (!["male", "female"].includes(person.gender) || !validBirthDate(person.birth_date)) {
        return { error: "invalid_profile" };
    }
    return { value: { surname, first_name, patronymic, gender: person.gender, birth_date: person.birth_date } };
}

function validOwnProfile(row, context) {
    return row && Number(row.chat_id) === context.chatId &&
        Number(row.telegram_user_id) === context.actorId &&
        typeof row.person_id === "string" &&
        typeof row.surname === "string" && typeof row.first_name === "string" &&
        (row.patronymic === null || typeof row.patronymic === "string") &&
        ["male", "female"].includes(row.gender) &&
        typeof row.birth_date === "string" &&
        (row.photo_path === null || typeof row.photo_path === "string") &&
        ["alive", "deceased"].includes(row.status);
}

function ownProfileResponse(row) {
    if (!row) return null;
    return { surname: row.surname, first_name: row.first_name, patronymic: row.patronymic,
        gender: row.gender, birth_date: row.birth_date, status: row.status,
        has_photo: typeof row.photo_path === "string" && !!row.photo_path };
}

async function readOwnProfile(context, env) {
    const query = "?select=" + SELF_COLUMNS + "&" +
        membershipFilter(context.chatId, context.actorId) + "&limit=2";
    const res = await db(env, query, {}, "oila_people");
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length > 1 ||
        (rows.length && !validOwnProfile(rows[0], context))) throw new Error("invalid_profile_response");
    return rows[0] || null;
}

// Group visibility is stored with the phone. During testing accept only these
// deliberately artificial values, never a user's actual telephone number.
const TEST_PHONE = /^\+99800000000[0-9]$/;
const PRIVATE_PHONE_COLUMNS = "chat_id,person_id,phone,show_phone_to_group";

function checkedTestPhone(value) {
    if (value === null) return { value: null };
    if (typeof value !== "string" || value.length > 40) return { error: "invalid_phone" };
    const trimmed = value.trim();
    if (!trimmed) return { value: null };
    if (!/^[+0-9 ()-]+$/.test(trimmed)) return { error: "invalid_phone" };
    const normalized = trimmed.replace(/[ ()-]/g, "");
    if (!TEST_PHONE.test(normalized)) return { error: "test_phone_only" };
    return { value: normalized };
}

function privatePhoneFilter(context, profile) {
    // Never accept a person's UUID, group, or role from the request body.
    // A private row must belong to the profile of this signed Telegram user
    // in the verified group, even when the caller is its owner or admin.
    if (!validOwnProfile(profile, context) || !UUID.test(profile.person_id) ||
        !isStoredTestProfile(profile)) throw new Error("invalid_private_profile");
    return "chat_id=eq." + context.chatId + "&person_id=eq." +
        encodeURIComponent(profile.person_id);
}

function validPrivateIdentity(row, context, profile) {
    return row && Number(row.chat_id) === context.chatId &&
        row.person_id === profile.person_id;
}

async function withPhoneDeadline(task) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
        return await task(controller.signal);
    } finally {
        clearTimeout(timer);
    }
}

async function readOwnPhone(context, profile, env) {
    const empty = {phone:null, show_phone_to_group:true};
    if (!profile) return empty;
    const filter = privatePhoneFilter(context, profile);
    return await withPhoneDeadline(async signal => {
        const res = await db(env, "?select=" + PRIVATE_PHONE_COLUMNS + "&" +
            filter + "&limit=2", { signal }, "oila_people_private");
        const rows = await res.json();
        if (!Array.isArray(rows) || rows.length > 1 ||
            (rows.length && !validPrivateIdentity(rows[0], context, profile))) {
            throw new Error("invalid_private_response");
        }
        if (!rows.length) return empty;
        const {phone, show_phone_to_group} = rows[0];
        if (typeof show_phone_to_group !== "boolean" ||
            (phone !== null && (typeof phone !== "string" || !TEST_PHONE.test(phone)))) {
            throw new Error("invalid_private_response");
        }
        return {phone, show_phone_to_group};
    });
}

async function saveOwnPhone(context, profile, {phone, show_phone_to_group}, env) {
    const filter = privatePhoneFilter(context, profile);
    if (profile.status !== "alive" || typeof show_phone_to_group !== "boolean" ||
        (phone !== null && (typeof phone !== "string" || !TEST_PHONE.test(phone)))) {
        throw new Error("invalid_private_update");
    }
    return await withPhoneDeadline(async signal => {
        // Keep the visibility preference even if the number is cleared.
        // The composite primary key allows one phone row per verified
        // person and group. Both IDs are derived on the server.
        const res = await db(env, "?select=" + PRIVATE_PHONE_COLUMNS +
            "&on_conflict=chat_id,person_id", {
            method: "POST",
            signal,
            headers: { Prefer: "resolution=merge-duplicates,return=representation" },
            body: JSON.stringify({ chat_id: context.chatId, person_id: profile.person_id, phone, show_phone_to_group })
        }, "oila_people_private");
        const rows = await res.json();
        if (!Array.isArray(rows) || rows.length !== 1 ||
            !validPrivateIdentity(rows[0], context, profile) || rows[0].phone !== phone ||
            rows[0].show_phone_to_group !== show_phone_to_group) {
            throw new Error("invalid_private_response");
        }
        return {phone, show_phone_to_group};
    });
}

async function saveOwnProfile(context, profile, env, phoneUpdate) {
    const previous = await readOwnProfile(context, env);
    if (previous && previous.status !== "alive") {
        return json({ ok: false, error: "profile_not_editable" }, 409, true);
    }
    let res;
    if (previous) {
        // Only the signed caller's own living profile in this signed group.
        // Never modify created_by, Telegram identity, status or photo path.
        const query = "?select=" + SELF_COLUMNS + "&" +
            membershipFilter(context.chatId, context.actorId) + "&status=eq.alive";
        res = await db(env, query, {
            method: "PATCH", headers: { Prefer: "return=representation" },
            body: JSON.stringify(profile)
        }, "oila_people");
    } else {
        // UNIQUE(chat_id, telegram_user_id) prevents duplicate self profiles.
        // Ignore concurrent insert conflicts instead of overwriting a profile.
        const query = "?select=" + SELF_COLUMNS + "&on_conflict=chat_id,telegram_user_id";
        res = await db(env, query, {
            method: "POST",
            headers: { Prefer: "resolution=ignore-duplicates,return=representation" },
            body: JSON.stringify({
                chat_id: context.chatId, telegram_user_id: context.actorId,
                created_by: context.actorId, status: "alive", ...profile
            })
        }, "oila_people");
    }
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length !== 1 || !validOwnProfile(rows[0], context)) {
        return json({ ok: false, error: "profile_conflict" }, 409, true);
    }
    console.info("OILA_PROFILE: " + (previous ? "updated" : "created"));
    const result = { ok: true, profile: ownProfileResponse(rows[0]) };
    // Older clients omit phoneUpdate and cannot overwrite the private field.
    if (phoneUpdate !== undefined) {
        try {
            Object.assign(result, await saveOwnPhone(context, rows[0], phoneUpdate, env));
        } catch {
            // The profile is already committed. A private write can fail or
            // time out after committing; report only an unconfirmed result.
            result.phone_error = "unavailable";
            console.warn("OILA_PHONE: save_unconfirmed");
        }
    }
    return json(result, 200, true);
}

// Private, compressed test photographs. Original images are never uploaded.
// JPEG headers and framing are checked here; the client performs the actual
// image decode, crop, resizing and re-encoding.
const PHOTO_SIZE = 320;
const MAX_PHOTO_BYTES = 80 * 1024;
const MAX_PHOTO_BASE64 = Math.ceil(MAX_PHOTO_BYTES / 3) * 4;
const PHOTO_PREFIX = "data:image/jpeg;base64,";
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

async function readBoundedBytes(message, limit) {
    const declared = Number(message.headers.get("Content-Length"));
    if (declared > limit) throw new Error("body_too_large");
    if (!message.body) return new Uint8Array();
    const reader = message.body.getReader();
    const chunks = [];
    let total = 0;
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            total += value.byteLength;
            if (total > limit) {
                await reader.cancel().catch(() => {});
                throw new Error("body_too_large");
            }
            chunks.push(value);
        }
    } finally {
        reader.releaseLock();
    }
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
        bytes.set(chunk, offset);
        offset += chunk.byteLength;
    }
    return bytes;
}

function validPhotoJpeg(bytes) {
    const n = bytes.length;
    if (n < 32 || n > MAX_PHOTO_BYTES || bytes[0] !== 0xff || bytes[1] !== 0xd8 ||
        bytes[n - 2] !== 0xff || bytes[n - 1] !== 0xd9) return false;
    let offset = 2, frame = false, scans = 0, inScan = false;
    const read16 = i => bytes[i] * 256 + bytes[i + 1];
    const starts = (i, end, value) => i + value.length <= end &&
        Array.from(value).every((c, j) => bytes[i + j] === c.charCodeAt(0));
    while (offset < n) {
        if (inScan) {
            // Skip entropy-coded data, stuffed 0xff bytes and restart markers.
            while (offset < n && bytes[offset] !== 0xff) offset++;
            if (offset >= n) return false;
            let next = offset + 1;
            while (next < n && bytes[next] === 0xff) next++;
            if (next >= n) return false;
            const marker = bytes[next];
            if (marker === 0 || (marker >= 0xd0 && marker <= 0xd7)) {
                offset = next + 1;
                continue;
            }
            inScan = false;
        }
        if (bytes[offset++] !== 0xff) return false;
        while (offset < n && bytes[offset] === 0xff) offset++;
        if (offset >= n) return false;
        const marker = bytes[offset++];
        if (marker === 0xd9) return offset === n && frame && scans > 0;
        if (offset + 2 > n) return false;
        const length = read16(offset);
        const start = offset + 2, end = offset + length;
        if (length < 2 || end > n - 2) return false;
        if (marker === 0xc0 || marker === 0xc2) {
            if (frame || length < 11 || bytes[start] !== 8 ||
                read16(start + 1) !== PHOTO_SIZE || read16(start + 3) !== PHOTO_SIZE) return false;
            const components = bytes[start + 5];
            if (![1, 3].includes(components) || length !== 8 + 3 * components) return false;
            frame = true;
        } else if (marker === 0xda) {
            if (!frame || length < 8 || length !== 6 + 2 * bytes[start]) return false;
            scans++;
            inScan = true;
        } else if (marker === 0xe0) {
            // Standard JFIF header, without an embedded thumbnail.
            if (length !== 16 || !starts(start, end, "JFIF\0") ||
                bytes[end - 2] !== 0 || bytes[end - 1] !== 0) return false;
        } else if (marker === 0xe2) {
            // Some browser encoders include a color profile.
            if (!starts(start, end, "ICC_PROFILE\0")) return false;
        } else if (marker === 0xee) {
            if (length !== 14 || !starts(start, end, "Adobe")) return false;
        } else if (![0xdb, 0xc4, 0xdd].includes(marker)) {
            // Reject EXIF/GPS, comments, extra metadata, and unsupported frames.
            return false;
        }
        offset = end;
    }
    return false;
}

function decodePhoto(value) {
    if (typeof value !== "string" || !value.startsWith(PHOTO_PREFIX) ||
        value.length > PHOTO_PREFIX.length + MAX_PHOTO_BASE64) return null;
    const encoded = value.slice(PHOTO_PREFIX.length);
    if (!encoded || encoded.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) return null;
    try {
        const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
        return validPhotoJpeg(bytes) ? bytes : null;
    } catch {
        return null;
    }
}

function encodePhoto(bytes) {
    let binary = "";
    for (let i = 0; i < bytes.length; i += 8192) {
        binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    }
    return PHOTO_PREFIX + btoa(binary);
}

function ownPhotoPrefix(context, row) {
    if (!validOwnProfile(row, context) || !UUID.test(row.person_id)) {
        throw new Error("invalid_photo_profile");
    }
    return "test/" + context.chatId + "/" + row.person_id + "/";
}

function isOwnPhotoPath(path, context, row) {
    const prefix = ownPhotoPrefix(context, row);
    if (typeof path !== "string" || !path.startsWith(prefix)) return false;
    const file = path.slice(prefix.length);
    return file.endsWith(".jpg") && UUID.test(file.slice(0, -4));
}

function isStoredTestProfile(row) {
    return row && !checkedTestProfile(Object.fromEntries(SELF_FIELDS.map(key => [key, row[key]]))).error;
}

async function photoStorage(env, path, options = {}) {
    const base = (env.SUPABASE_URL || "").replace(/\/+$/, "");
    if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(base) || !env.SUPABASE_SECRET_KEY) {
        throw new Error("storage_configuration");
    }
    const response = await fetch(base + "/storage/v1/" + path, {
        ...options,
        redirect: "error",
        headers: { apikey: env.SUPABASE_SECRET_KEY, ...(options.headers || {}) }
    });
    if (!response.ok) throw new Error("storage_request_failed");
    return response;
}

function encodedPhotoPath(path) {
    return path.split("/").map(encodeURIComponent).join("/");
}

async function removeStoredPhoto(path,env) {
    try {
        await photoStorage(env, "object/oila-people", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ prefixes: [path] })
        });
        return true;
    } catch {
        // Never expose a path or a photograph in logs. Failed cleanup needs
        // later reconciliation rather than deleting an uncertain live object.
        console.warn("OILA_PHOTO: cleanup_failed");
        return false;
    }
}

// A photo is read only from the already verified caller's profile row.
// Reuse the row for a combined profile read instead of querying it twice.
async function readOwnPhotoData(row, context, env) {
    if (!row || row.photo_path === null) return null;
    if (!isStoredTestProfile(row) || !isOwnPhotoPath(row.photo_path, context, row)) {
        throw new Error("photo_access_denied");
    }
    return readCheckedJpeg(row.photo_path,env);
}

async function readCheckedJpeg(path,env) {
    // A slow or unavailable photo must not indefinitely delay the profile.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
        const res = await photoStorage(env, "object/authenticated/oila-people/" +
            encodedPhotoPath(path), { method: "GET", signal: controller.signal });
        const bytes = await readBoundedBytes(res, MAX_PHOTO_BYTES);
        if (!validPhotoJpeg(bytes)) throw new Error("invalid_stored_photo");
        return encodePhoto(bytes);
    } finally {
        clearTimeout(timer);
    }
}

async function getOwnPhoto(context, env) {
    const row = await readOwnProfile(context, env);
    try {
        return json({ ok: true, photo: await readOwnPhotoData(row, context, env) }, 200, true);
    } catch (error) {
        if (error?.message === "photo_access_denied") {
            return json({ ok: false, error: "access_denied" }, 403, true);
        }
        throw error;
    }
}

async function saveOwnPhoto(context, body, env) {
    const bytes = decodePhoto(body.photo);
    if (!bytes) return json({ ok: false, error: "invalid_photo" }, 400, true);
    const row = await readOwnProfile(context, env);
    if (!row || row.status !== "alive" || !isStoredTestProfile(row)) {
        return json({ ok: false, error: "profile_not_editable" }, 409, true);
    }
    const previous = row.photo_path;
    if (previous !== null && !isOwnPhotoPath(previous, context, row)) {
        throw new Error("invalid_previous_photo_path");
    }
    const filter=membershipFilter(context.chatId,context.actorId)+"&status=eq.alive";
    return storeProfilePhoto(context,row,bytes,filter,env);
}

async function readPhotoRow(context,id,env) {
    const rows=await (await db(env,"?select="+SELF_COLUMNS+"&chat_id=eq."+context.chatId+
        "&person_id=eq."+id+"&limit=2",{},"oila_people")).json();
    if(!Array.isArray(rows)||rows.length!==1||Number(rows[0].chat_id)!==context.chatId||
        rows[0].person_id!==id) throw Error("invalid_photo_record");
    return rows[0];
}

async function saveKinPhoto(context,body,env) {
    const id=body.person_id;
    const fail=(error,status=400)=>json({ok:false,error},status,true);
    if(!relativeUuid(id)) return fail("invalid_person");
    const bytes=decodePhoto(body.photo);
    if(!bytes) return fail("invalid_photo");
    const res=await listRelatives(context,"all",null,env,id);
    if(!res.ok)return res;
    const person=(await res.json()).relatives.find(p=>p.person_id===id);
    if(!person?.can_edit || person.linked!==false)return fail("access_denied",403);
    const [row,pending]=await Promise.all([readPhotoRow(context,id,env),
        db(env,"?select=target_person_id&chat_id=eq."+context.chatId+"&target_person_id=eq."+id+
            "&status=eq.pending&limit=1",{},"oila_profile_claims").then(r=>r.json())]);
    if(!Array.isArray(pending)||pending.length)return fail("claim_pending",409);
    if(row.telegram_user_id!==null || Number(row.created_by)!==context.actorId ||
        !isStoredTestProfile(row) || row.status!==person.status)return fail("access_denied",403);
    const filter="chat_id=eq."+context.chatId+"&created_by=eq."+context.actorId+
        "&telegram_user_id=is.null&status=eq."+row.status;
    return storeProfilePhoto(context,row,bytes,filter,env);
}

async function storeProfilePhoto(context,row,bytes,filter,env) {
    const previous=row.photo_path;
    const prefix="test/"+context.chatId+"/"+row.person_id+"/";
    if(!relativeUuid(row.person_id) || Number(row.chat_id)!==context.chatId ||
        (previous!==null && (typeof previous!=="string" || !previous.startsWith(prefix) ||
         !previous.endsWith(".jpg") || !relativeUuid(previous.slice(prefix.length,-4)))))
        throw Error("invalid_photo_path");
    const path=prefix+crypto.randomUUID()+".jpg";
    try {
        await photoStorage(env, "object/oila-people/" + encodedPhotoPath(path), {
            method: "POST",
            headers: { "Content-Type": "image/jpeg", "Cache-Control": "max-age=0", "x-upsert": "false" },
            body: bytes
        });
    } catch {
        // No profile update has occurred; this newly generated path is safe to
        // clean up even if the upload's response was lost.
        await removeStoredPhoto(path,env);
        throw new Error("photo_upload_failed");
    }

    let stored = false;
    try {
        // Compare-and-swap prevents a simultaneous edit from replacing
        // another request's successful photograph.
        const query = "?select=" + SELF_COLUMNS + "&" +
            filter + "&person_id=eq." + encodeURIComponent(row.person_id) + "&photo_path=" +
            (previous === null ? "is.null" : "eq." + encodeURIComponent(previous));
        const res = await db(env, query, {
            method: "PATCH",
            headers: { Prefer: "return=representation" },
            body: JSON.stringify({ photo_path: path })
        }, "oila_people");
        const rows = await res.json();
        stored = Array.isArray(rows) && rows.length === 1 &&
            Number(rows[0].chat_id)===context.chatId && rows[0].person_id === row.person_id &&
            rows[0].photo_path === path;
    } catch {
        // A network failure may occur after the database committed the update.
        // Re-read before deciding whether a new object may safely be deleted.
    }
    if (!stored) {
        let current;
        try {
            current = await readPhotoRow(context,row.person_id,env);
        } catch {
            console.warn("OILA_PHOTO: reconciliation_required");
            return json({ ok: false, error: "unavailable" }, 503, true);
        }
        if (current?.person_id === row.person_id && current.photo_path === path) {
            stored = true;
        } else {
            await removeStoredPhoto(path,env);
            return json({ ok: false, error: "photo_conflict" }, 409, true);
        }
    }

    // Only delete the old file after the database points at the new one.
    const cleaned = previous === null || await removeStoredPhoto(previous,env);
    console.info("OILA_PHOTO: saved");
    return json({ ok: true, has_photo: true, ...(cleaned ? {} : { cleanup_pending: true }) }, 200, true);
}

async function profileApi(identity, body, path, env) {
    const started = Date.now();
    const result = await checkGroupContext(identity, env);
    if (!result.context) return json({ ok: false, error: result.group_error || "group_required" },
        result.group_error === "unavailable" ? 503 : 403, true);
    const context = result.context;
    try {
        const member = await enrollTestMember(context, env);
        if (!member.is_active && context.member.status !== "creator") {
            return json({ ok: false, error: "member_inactive" }, 403, true);
        }
        if (path === "/api/profile/get") {
            const row = await readOwnProfile(context, env);
            const result = { ok: true, profile: ownProfileResponse(row) };
            // Separate opt-ins preserve the old clients' response shape.
            // Both reads run concurrently after group AND profile verification.
            // Never expose private fields in a generic profile response.
            const privateReads = [];
            if (body.includePhoto === true) {
                privateReads.push((async () => {
                    try {
                        result.photo = await readOwnPhotoData(row, context, env);
                    } catch {
                        result.photo = null;
                        result.photo_error = "unavailable";
                        console.warn("OILA_PHOTO: combined_read_failed");
                    }
                })());
            }
            if (body.includePhone === true) {
                privateReads.push((async () => {
                    try {
                        Object.assign(result, await readOwnPhone(context, row, env));
                    } catch {
                        result.phone_error = "unavailable";
                        // Do not include the telephone number or IDs in logs.
                        console.warn("OILA_PHONE: load_failed");
                    }
                })());
            }
            await Promise.all(privateReads);
            console.info("OILA_PERF: profile_load_ms=" + (Date.now() - started));
            return json(result, 200, true);
        }
        if (path === "/api/profile/photo/get") return await getOwnPhoto(context, env);
        if (path === "/api/profile/photo/save") return await saveOwnPhoto(context, body, env);
        if (path === "/api/profile/save") {
            const checked = checkedTestProfile(body.person);
            if (checked.error) return json({ ok: false, error: checked.error }, 400, true);
            let phoneUpdate;
            if (Object.hasOwn(body,"show_phone_to_group") &&
                (!Object.hasOwn(body,"phone") || typeof body.show_phone_to_group !== "boolean"))
                return json({ok:false,error:"invalid_visibility"},400,true);
            if (Object.hasOwn(body, "phone")) {
                const checkedPhone = checkedTestPhone(body.phone);
                if (checkedPhone.error) return json({ ok: false, error: checkedPhone.error }, 400, true);
                // Older forms promised privacy. Only the new form can enable sharing.
                phoneUpdate = {phone:checkedPhone.value, show_phone_to_group:body.show_phone_to_group === true};
            }
            return await saveOwnProfile(context, checked.value, env, phoneUpdate);
        }
    } catch {
        console.warn("OILA_PROFILE: request_failed");
        return json({ ok: false, error: "unavailable" }, 503, true);
    }
    return json({ ok: false, error: "not_found" }, 404, true);
}

// Fictional, unlinked relatives. A confirmed member may add a relative
// of their own living profile only. Existing Telegram accounts are not
// linked by either endpoint; consent requests will be a separate phase.
const RELATIVE_PAGE_SIZE = 12;
const FAMILY_RELATIONS = [
    "father", "mother", "older_brother", "younger_brother",
    "older_sister", "younger_sister", "husband", "wife", "son", "daughter"
];
const EXTENDED_RELATIONS = [
    "grandfather", "grandmother", "paternal_uncle", "paternal_aunt",
    "maternal_uncle", "maternal_aunt", "niece_nephew", "cousin",
    "sister_spouse", "father_in_law", "mother_in_law"
];
const MALE_RELATIONS = ["father", "older_brother", "younger_brother", "husband",
    "son", "grandfather", "paternal_uncle", "maternal_uncle", "father_in_law"];
const FEMALE_RELATIONS = ["mother", "older_sister", "younger_sister", "wife",
    "daughter", "grandmother", "paternal_aunt", "maternal_aunt", "mother_in_law"];
const RELATIVE_FIELDS = [...SELF_FIELDS, "relationship_type", "status", "death_date"];
const RELATION_COLUMNS = "chat_id,person_id,related_person_id,relationship_type,created_by";
const RELATIVE_COLUMNS = "chat_id,person_id,telegram_user_id,created_by,surname,first_name,patronymic,gender,birth_date,status,death_date,photo_path";

function relativeUuid(value) {
    return typeof value === "string" && UUID.test(value) && value === value.toLowerCase();
}

function checkedRelationship(value) {
    if (typeof value !== "string" || value.length > 160) return null;
    const normalized = value.normalize("NFC").trim();
    if (FAMILY_RELATIONS.includes(normalized) || EXTENDED_RELATIONS.includes(normalized)) return normalized;
    if (!normalized.startsWith("custom:")) return null;
    const label = normalized.slice(7).trim();
    // Store text, not HTML or a formatted display label. The complete
    // canonical relation must match the SQL function's 80-character cap.
    if (!label || Array.from(label).length > 73 ||
        /[\p{Cc}\p{Cf}<>]/u.test(label) || !/[\p{L}]/u.test(label)) return null;
    return "custom:" + label;
}

function relationshipGender(type, gender) {
    return !(MALE_RELATIONS.includes(type) && gender !== "male") &&
        !(FEMALE_RELATIONS.includes(type) && gender !== "female");
}

function checkedRelative(person) {
    if (!person || typeof person !== "object" || Array.isArray(person) ||
        Object.keys(person).some(key => !RELATIVE_FIELDS.includes(key))) {
        return { error: "invalid_relative" };
    }
    const profile = checkedTestProfile(Object.fromEntries(SELF_FIELDS.map(key => [key, person[key]])));
    if (profile.error) return profile;
    const type = checkedRelationship(person.relationship_type);
    if (!type) return { error: "invalid_relationship" };
    if (!relationshipGender(type, profile.value.gender)) return { error: "relationship_gender_mismatch" };
    const status = person.status;
    const death_date = person.death_date === "" || person.death_date == null ? null : person.death_date;
    if (!["alive", "deceased"].includes(status) ||
        (status === "alive" && death_date !== null) ||
        (death_date !== null && (!validBirthDate(death_date) || death_date < profile.value.birth_date))) {
        return { error: "invalid_relative" };
    }
    return { value: { ...profile.value, relationship_type: type, status, death_date } };
}

async function addRelative(context, requestId, relative, env) {
    // Only the operation's new UUID comes from the client. Both group
    // and actor identities come from the verified Telegram context.
    const base = (env.SUPABASE_URL || "").replace(/\/+$/, "");
    if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(base) || !env.SUPABASE_SECRET_KEY) {
        throw new Error("database_configuration");
    }
    const res = await fetch(base + "/rest/v1/rpc/oila_add_test_relative_v1", {
        method: "POST",
        redirect: "error",
        headers: { apikey: env.SUPABASE_SECRET_KEY, "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
            p_chat_id: context.chatId,
            p_actor_id: context.actorId,
            p_new_person_id: requestId,
            p_surname: relative.surname,
            p_first_name: relative.first_name,
            p_patronymic: relative.patronymic,
            p_gender: relative.gender,
            p_birth_date: relative.birth_date,
            p_relationship_type: relative.relationship_type,
            p_status: relative.status,
            p_death_date: relative.death_date
        })
    });
    const result = await res.json();
    if (!res.ok) {
        // Map only known database errors. Do not send diagnostics, IDs or
        // database details (which may include row contents) to the browser.
        if (result?.code === "42501" && result?.message === "relative_access_denied") {
            return json({ ok: false, error: "access_denied" }, 403, true);
        }
        if (result?.code === "22023" && result?.message === "self_profile_required") {
            return json({ ok: false, error: "self_profile_required" }, 409, true);
        }
        if (result?.code === "22023" && ["invalid_relative", "invalid_relationship",
            "relationship_gender_mismatch"].includes(result?.message)) {
            return json({ ok: false, error: result.message }, 400, true);
        }
        if (result?.code === "23505") return json({ ok: false, error: "relative_conflict" }, 409, true);
        throw new Error("relative_rpc_failed");
    }
    if (result !== requestId) throw new Error("invalid_relative_rpc_response");
    console.info("OILA_RELATIVE: saved");
    return json({ ok: true, person_id: requestId }, 200, true);
}

function relativeInScope(type, scope) {
    return scope === "all" || (scope === "family" ? FAMILY_RELATIONS.includes(type) :
        !FAMILY_RELATIONS.includes(type));
}

function validRelativeLink(row, context, self, scope, cursor) {
    return row && Number(row.chat_id) === context.chatId &&
        row.person_id === self.person_id && Number(row.created_by) === context.actorId &&
        relativeUuid(row.related_person_id) && row.related_person_id !== self.person_id &&
        (!cursor || row.related_person_id > cursor) &&
        typeof row.relationship_type === "string" &&
        checkedRelationship(row.relationship_type) === row.relationship_type &&
        relativeInScope(row.relationship_type, scope);
}

function validRelativeRecord(row, context, link) {
    if (!row || Number(row.chat_id) !== context.chatId || (row.telegram_user_id !== null && !isUserId(Number(row.telegram_user_id))) ||
        Number(row.created_by) !== context.actorId || row.person_id !== link.related_person_id) return false;
    const checked = checkedRelative({
        surname: row.surname, first_name: row.first_name, patronymic: row.patronymic,
        gender: row.gender, birth_date: row.birth_date, status: row.status,
        death_date: row.death_date, relationship_type: link.relationship_type
    });
    return !checked.error;
}

// The add RPC creates a fresh target and one incoming edge. Claiming it
// preserves created_by. Resolve that edge only for its verified new owner.
function inverseKin(type, gender) {
    if (!["male","female"].includes(gender)) return null;
    const male = gender === "male";
    switch(type) {
        case "father": case "mother": return male ? "son" : "daughter";
        case "son": case "daughter": return male ? "father" : "mother";
        case "older_brother": case "older_sister": return male ? "younger_brother" : "younger_sister";
        case "younger_brother": case "younger_sister": return male ? "older_brother" : "older_sister";
        case "wife": case "husband": return male ? "husband" : "wife";
        case "maternal_uncle": case "maternal_aunt":
        case "paternal_uncle": case "paternal_aunt": return "niece_nephew";
        default: return null;
    }
}

// Fetch the matching relative and only their shared phone in the relationship query.
async function kinRows(env,query,reverse,joined) {
    if (joined) {
        const key = reverse ? "person_id" : "related_person_id";
        const fk = "oila_relationships_chat_id_"+key+"_fkey";
        query = query.replace("?select="+RELATION_COLUMNS, "?select="+RELATION_COLUMNS+
            ",kin:oila_people!"+fk+"("+RELATIVE_COLUMNS+
            ",contact:oila_people_private("+PRIVATE_PHONE_COLUMNS+"))")+
            "&kin.contact.show_phone_to_group=eq.true&kin.contact.phone=not.is.null";
    }
    return (await db(env,query,{},"oila_relationships")).json();
}

function publicKinCard(row,relationship_type,joined,photos) {
    // Keep the storage key inside this request. The list gets one boolean.
    const prefix="test/"+row.chat_id+"/"+row.person_id+"/";
    const path=row.photo_path;
    const has_photo=typeof path==="string" && path.startsWith(prefix) &&
        path.endsWith(".jpg") && relativeUuid(path.slice(prefix.length,-4));
    if(has_photo) photos?.set(row.person_id,path);
    const card = {has_photo,linked:row.telegram_user_id!==null,person_id:row.person_id,
        surname:row.surname,first_name:row.first_name,patronymic:row.patronymic,
        gender:row.gender,birth_date:row.birth_date,status:row.status,
        death_date:row.death_date,relationship_type};
    if (joined && card.linked && card.status==="alive") {
        const c=Array.isArray(row.contact) ? (row.contact.length===1 ? row.contact[0] : null) : row.contact;
        if (c && c.show_phone_to_group===true && c.person_id===row.person_id &&
            Number(c.chat_id)===Number(row.chat_id) && typeof c.phone==="string" &&
            TEST_PHONE.test(c.phone)) card.phone=c.phone;
    }
    return card;
}

async function incomingKin(context,self,scope,cursor,env,joined,photos) {
    const creator = Number(self.created_by);
    if (!isUserId(creator) || creator === context.actorId) return null;
    const filter = "&chat_id=eq." + context.chatId + "&created_by=eq." + creator;
    const query = "?select=" + RELATION_COLUMNS + filter + "&related_person_id=eq." + self.person_id +
        (cursor ? "&person_id=gt." + cursor : "") + "&limit=2";
    const rows = await kinRows(env,query,true,joined);
    if (!Array.isArray(rows) || rows.length>1) throw Error("ambiguous_incoming");
    if (!rows.length) return null;
    const edge = rows[0];
    if (Number(edge.chat_id)!==context.chatId || Number(edge.created_by)!==creator ||
        edge.related_person_id!==self.person_id || !relativeUuid(edge.person_id) ||
        edge.person_id===self.person_id || (cursor && edge.person_id<=cursor) ||
        typeof edge.relationship_type!=="string" || checkedRelationship(edge.relationship_type)!==edge.relationship_type)
        throw Error("invalid_incoming");
    const sample = inverseKin(edge.relationship_type,"male");
    if (!sample || !relativeInScope(sample,scope)) return null;
    // A source can itself be a claimed profile. Verify its current account,
    // not the creator of that source. Never select private columns.
    const q = "?select="+RELATIVE_COLUMNS+"&chat_id=eq."+context.chatId+
        "&person_id=eq."+edge.person_id+"&telegram_user_id=eq."+creator+"&limit=2";
    const sources = joined ? [edge.kin] : await (await db(env,q,{},"oila_people")).json();
    if (!Array.isArray(sources) || sources.length!==1) throw Error("missing_source");
    const source=sources[0];
    const type=inverseKin(edge.relationship_type,source.gender);
    if (source.person_id!==edge.person_id || Number(source.chat_id)!==context.chatId ||
        Number(source.telegram_user_id)!==creator || !type || !isStoredTestProfile(source) ||
        checkedRelative({...Object.fromEntries(SELF_FIELDS.map(k=>[k,source[k]])),
            status:source.status,death_date:source.death_date,relationship_type:type}).error)
        throw Error("invalid_source");
    return publicKinCard(source,type,joined,photos);
}

// Only called after live Telegram membership and group checks.
async function sharedContacts(context, env, ids = null, cursor = null) {
    const limit = ids ? ids.length : RELATIVE_PAGE_SIZE + 1;
    if (!limit) return [];
    if (ids && !ids.every(relativeUuid)) throw Error("bad_contact_ids");
    const query = "?select=" + PRIVATE_PHONE_COLUMNS +
        ",oila_people!inner(chat_id,person_id,surname,first_name,telegram_user_id,status)" +
        "&chat_id=eq." + context.chatId + "&show_phone_to_group=eq.true&phone=not.is.null" +
        "&oila_people.status=eq.alive&oila_people.telegram_user_id=not.is.null" +
        (ids ? "&person_id=in.(" + ids.join(",") + ")" : "") +
        (cursor ? "&person_id=gt." + cursor : "") + "&order=person_id.asc&limit=" + limit;
    const rows = await withPhoneDeadline(async signal =>
        (await db(env, query, {signal}, "oila_people_private")).json());
    if (!Array.isArray(rows) || rows.length > limit) throw Error("invalid_contacts");
    return rows.map(row => {
        const p = row.oila_people;
        if (!relativeUuid(row.person_id) || (ids && !ids.includes(row.person_id)) ||
            Number(row.chat_id) !== context.chatId || row.show_phone_to_group !== true ||
            typeof row.phone !== "string" || !TEST_PHONE.test(row.phone) ||
            !p || p.person_id !== row.person_id || Number(p.chat_id) !== context.chatId ||
            !isUserId(Number(p.telegram_user_id)) || p.status !== "alive" ||
            typeof p.surname !== "string" || typeof p.first_name !== "string" ||
            !isTestPersonName(p.surname) || !isTestPersonName(p.first_name)) throw Error("invalid_contact");
        return {person_id:p.person_id, surname:p.surname, first_name:p.first_name, phone:row.phone};
    });
}

async function attachPhones(context, cards, env) {
    const targets = cards.filter(c => c.linked && c.status === "alive");
    try {
        const contacts = await sharedContacts(context,env,targets.map(c => c.person_id));
        const phones = new Map(contacts.map(c => [c.person_id,c.phone]));
        for (const c of targets) if (phones.has(c.person_id)) c.phone = phones.get(c.person_id);
    } catch {
        console.warn("OILA_PHONE: contacts_unavailable");
    }
}

// Reuse both relationship checks, even when the client supplies a UUID directly.
async function relativeCard(context, id, env) {
    if (!relativeUuid(id)) return json({ok:false,error:"invalid_person"},400,true);
    const photos=new Map();
    const started=Date.now();
    const response = await listRelatives(context,"all",null,env,id,photos);
    if (!response.ok) return response;
    const page = await response.json();
    const person = page.relatives.find(r=>r.person_id===id);
    if (!person) return json({ok:false,error:"not_found"},404,true);
    const result = {ok:true,person,photo:null};
    const lookup=Date.now()-started;
    if ((person.linked || person.can_edit===true) && person.has_photo && photos.has(id)) {
        try {
            result.photo=await readCheckedJpeg(photos.get(id),env);
        } catch {
            result.photo_error="unavailable";
        }
    }
    console.info("OILA_PERF: card_lookup_ms="+lookup+" photo_ms="+(Date.now()-started-lookup));
    return json(result,200,true);
}

async function listRelatives(context, scope, cursor, env, target=null, photos=null) {
    const self = await readOwnProfile(context, env);
    if (!self) {
        return json({ ok: true, relatives: [], nextCursor: null, self_required: true, can_add: false }, 200, true);
    }
    if (!relativeUuid(self.person_id) || !isStoredTestProfile(self)) {
        return json({ ok: false, error: "access_denied" }, 403, true);
    }
    const started=Date.now();
    let joined=true;
    try {
        try {
            return await loadKinPage(context,scope,cursor,env,target,self,true,photos);
        } catch {
            joined=false;
            photos?.clear();
            return await loadKinPage(context,scope,cursor,env,target,self,false,photos);
        }
    } finally {
        console.info("OILA_PERF: kin_ms="+(Date.now()-started)+" joined="+joined);
    }
}

async function loadKinPage(context,scope,cursor,env,target,self,joined,photos) {
    // Links originate at the verified caller's own profile, and for this
    // test phase retain direct relatives created by the caller after linking.
    // All reads are scoped by group, actor and the server-derived source.
    const relationFilter = scope === "all" ? "" : "&relationship_type=" +
        (scope === "family" ? "in." : "not.in.") + "(" + FAMILY_RELATIONS.join(",") + ")";
    const query = "?select=" + RELATION_COLUMNS + "&chat_id=eq." + context.chatId +
        "&person_id=eq." + self.person_id + "&created_by=eq." + context.actorId +
        relationFilter + (target ? "&related_person_id=eq."+target : "") + (cursor ? "&related_person_id=gt." + cursor : "") +
        "&order=related_person_id.asc&limit=" + (RELATIVE_PAGE_SIZE + 1);
    const [links,reverse] = await Promise.all([kinRows(env,query,false,joined),
        incomingKin(context,self,scope,cursor,env,joined,photos)]);
    const incoming = !target || reverse?.person_id===target ? reverse : null;
    if (!Array.isArray(links) || links.length > RELATIVE_PAGE_SIZE + 1 ||
        links.some((link, i) => (target && link.related_person_id!==target) || !validRelativeLink(link, context, self, scope, cursor) ||
            (i > 0 && links[i - 1].related_person_id >= link.related_person_id))) {
        throw new Error("invalid_relative_links");
    }
    const page = links.slice(0, RELATIVE_PAGE_SIZE);
    if (!page.length) {
        if (!joined && incoming) await attachPhones(context,[incoming],env);
        return json({ ok: true, relatives: incoming ? [incoming] : [], nextCursor: null,
            self_required: false, can_add: self.status === "alive" }, 200, true);
    }
    const ids = page.map(link => link.related_person_id);
    const peopleQuery = "?select=" + RELATIVE_COLUMNS + "&chat_id=eq." + context.chatId +
        "&created_by=eq." + context.actorId + "&person_id=in.(" + ids.join(",") + ")&limit=" + RELATIVE_PAGE_SIZE;
    const rows = joined ? page.map(link=>link.kin) :
        await (await db(env, peopleQuery, {}, "oila_people")).json();
    if (!Array.isArray(rows) || rows.length !== ids.length) throw new Error("invalid_relative_records");
    const index = new Map(rows.map(row => [row?.person_id, row]));
    if (index.size !== ids.length) throw new Error("invalid_relative_records");
    const relatives = page.map(link => {
        const row = index.get(link.related_person_id);
        if (!validRelativeRecord(row, context, link)) throw new Error("invalid_relative_record");
        return {...publicKinCard(row,link.relationship_type,joined,photos),
            can_edit:row.telegram_user_id===null && self.status==="alive"};
    });
    if (incoming && !index.has(incoming.person_id)) relatives.push(incoming);
    relatives.sort((a,b)=>a.person_id < b.person_id ? -1 : a.person_id > b.person_id ? 1 : 0);
    const more = links.length > RELATIVE_PAGE_SIZE || relatives.length > RELATIVE_PAGE_SIZE;
    const visible = relatives.slice(0,RELATIVE_PAGE_SIZE);
    if (!joined) await attachPhones(context,visible,env);
    return json({
        ok: true, relatives:visible,
        nextCursor: more ? visible.at(-1).person_id : null,
        self_required: false, can_add: self.status === "alive"
    }, 200, true);
}

async function editKin(context,body,env) {
    const id=body.person_id;
    const fail=(error,status=400)=>json({ok:false,error},status,true);
    if(!relativeUuid(id)) return fail("invalid_person");
    // Resolve the caller's own direct edge again. Reverse links and linked
    // profiles never receive edit rights, even for a group administrator.
    const res=await listRelatives(context,"all",null,env,id);
    if(!res.ok) return res;
    const current=(await res.json()).relatives.find(p=>p.person_id===id);
    if(!current || current.linked!==false || current.can_edit!==true)
        return fail("access_denied",403);
    const fields=["surname","first_name","patronymic","birth_date"];
    if(current.status==="deceased") fields.push("death_date");
    const input=body.changes;
    if(!input || typeof input!=="object" || Array.isArray(input) ||
        Object.keys(input).length!==fields.length || !fields.every(k=>Object.hasOwn(input,k)))
        return fail("invalid_relative");
    const before=body.before;
    if(!before || fields.some(k=>before[k]!==current[k])) return fail("profile_conflict",409);
    const checked=checkedRelative({...input,gender:current.gender,status:current.status,
        relationship_type:current.relationship_type});
    if(checked.error) return fail(checked.error);
    const patch=Object.fromEntries(fields.map(k=>[k,checked.value[k]]));
    const pending=await (await db(env,"?select=target_person_id&chat_id=eq."+context.chatId+
        "&target_person_id=eq."+id+"&status=eq.pending&limit=1",{},"oila_profile_claims")).json();
    if(!Array.isArray(pending)) throw Error("invalid_claims");
    if(pending.length) return fail("claim_pending",409);
    // Compare at write time as well, including the Telegram link. A claim
    // approved during the edit cannot be overwritten by the original author.
    const query="?select="+RELATIVE_COLUMNS+"&chat_id=eq."+context.chatId+
        "&person_id=eq."+id+"&created_by=eq."+context.actorId+"&telegram_user_id=is.null"+
        "&status=eq."+current.status+"&gender=eq."+current.gender+
        fields.map(k=>"&"+k+"="+(current[k]===null?"is.null":"eq."+encodeURIComponent(current[k]))).join("");
    const rows=await (await db(env,query,{method:"PATCH",headers:{Prefer:"return=representation"},
        body:JSON.stringify(patch)},"oila_people")).json();
    if(!Array.isArray(rows) || rows.length!==1) return fail("profile_conflict",409);
    const row=rows[0];
    if(row.telegram_user_id!==null || !validRelativeRecord(row,context,
        {related_person_id:id,relationship_type:current.relationship_type}) ||
        fields.some(k=>row[k]!==patch[k])) throw Error("edit_unconfirmed");
    return json({ok:true,person:{...publicKinCard(row,current.relationship_type,false),can_edit:true}},200,true);
}

async function relativeApi(identity, body, path, env) {
    const checked = await checkGroupContext(identity, env, true);
    if (!checked.context) return json({ ok: false, error: checked.group_error || "group_required" },
        checked.group_error === "unavailable" ? 503 : 403, true);
    const context = checked.context;
    try {
        const member = checked.membership ?? await enrollTestMember(context, env);
        // All regular members, administrators and owners can add their own
        // relatives, but the membership must be active for this phase.
        if (!member.is_active) return json({ ok: false, error: "member_inactive" }, 403, true);
        if (path === "/api/relatives/add") {
            if (!relativeUuid(body.requestId)) return json({ ok: false, error: "invalid_request_id" }, 400, true);
            const relative = checkedRelative(body.relative);
            if (relative.error) return json({ ok: false, error: relative.error }, 400, true);
            return await addRelative(context, body.requestId, relative.value, env);
        }
        if (path === "/api/relatives/photo/save") return await saveKinPhoto(context,body,env);
        if (path === "/api/relatives/edit") return await editKin(context,body,env);
        if (path === "/api/relatives/card") return await relativeCard(context,body.person_id,env);
        if (path === "/api/relatives/contacts") {
            const cursor = body.cursor ?? null;
            if (cursor !== null && !relativeUuid(cursor)) return json({ok:false,error:"invalid_cursor"},400,true);
            const rows = await sharedContacts(context,env,null,cursor);
            const contacts = rows.slice(0,RELATIVE_PAGE_SIZE);
            return json({ok:true,contacts,nextCursor:rows.length > contacts.length ? contacts.at(-1).person_id : null},200,true);
        }
        if (path === "/api/relatives/list") {
            const scope = body.scope ?? "all";
            const cursor = body.cursor ?? null;
            if (!["all", "family", "extended"].includes(scope) ||
                (cursor !== null && !relativeUuid(cursor))) {
                return json({ ok: false, error: "invalid_cursor" }, 400, true);
            }
            return await listRelatives(context, scope, cursor, env);
        }
    } catch {
        console.warn("OILA_RELATIVE: request_failed");
        return json({ ok: false, error: "unavailable" }, 503, true);
    }
    return json({ ok: false, error: "not_found" }, 404, true);
}

const CLAIM_ROUTES = ["/api/claims/recover","/api/claims/search", "/api/claims/submit", "/api/claims/mine",
    "/api/claims/review", "/api/claims/decide"];
const claimError = (error, status = 400) => json({ ok: false, error }, status, true);
const claimOk = result => json({ ok: true, ...result }, 200, true);

async function claimRows(ctx, filter, limit, env) {
    const response = await db(env, "?select=chat_id,request_id,requester_telegram_user_id,target_person_id,status,created_at,recovery_from" +
        "&chat_id=eq." + ctx.chatId + filter + "&limit=" + limit, {}, "oila_profile_claims");
    const rows = await response.json();
    if (!Array.isArray(rows) || rows.length > limit || rows.some(r =>
        Number(r.chat_id) !== ctx.chatId || !relativeUuid(r.request_id) || !relativeUuid(r.target_person_id) ||
        (r.recovery_from!==null && !isUserId(Number(r.recovery_from))) || !isUserId(Number(r.requester_telegram_user_id)) || !["pending","approved","rejected","cancelled"].includes(r.status)
        || !Number.isFinite(Date.parse(r.created_at)))) throw Error("invalid_claim_rows");
    return rows;
}

async function claimRpc(ctx, args, env, decision = false, recovery=false) {
    const base = (env.SUPABASE_URL || "").replace(/\/+$/, "");
    if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(base) || !env.SUPABASE_SECRET_KEY) throw Error("config");
    const name = recovery ? "oila_test_recovery_v1" : decision ? "oila_decide_test_profile_claim_v1" : "oila_submit_test_profile_claim_v1";
    const response = await fetch(base + "/rest/v1/rpc/" + name, {
        method:"POST", redirect:"error", headers:{apikey:env.SUPABASE_SECRET_KEY,"Content-Type":"application/json"},
        body:JSON.stringify({...args,p_chat_id:ctx.chatId,p_actor_id:ctx.actorId})
    });
    const result = await response.json();
    if (!response.ok) {
        if (["claim_access_denied","claim_requester_inactive"].includes(result?.message))
            return claimError(result.message,403);
        if (["pending_claim_exists","claim_self_profile_exists","claim_target_unavailable",
            "claim_unavailable","claim_already_decided"].includes(result?.message)) return claimError(result.message,409);
        throw Error("claim_rpc_failed");
    }
    if (!relativeUuid(result?.request_id) || (decision ?
        result.request_id !== (recovery?args.p_request:args.p_request_id) || result.status !== (recovery?args.p_action:args.p_decision) :
        !["pending","approved"].includes(result.status))) throw Error("invalid_claim_result");
    return claimOk({requestId:result.request_id,status:result.status});
}

async function liveClaimUser(ctx, id, env) {
    const m = await telegram(env,"getChatMember",{chat_id:ctx.chatId,user_id:id});
    if (m?.user?.id !== id || m.user.is_bot !== false || !isMember(m)) return null;
    return m.user;
}

async function claimApi(identity, body, path, env) {
    const verified = await checkGroupContext(identity,env);
    if (!verified.context) return claimError(verified.group_error || "group_required",
        verified.group_error === "unavailable" ? 503 : 403);
    const ctx = verified.context;
    try {
        const member = await enrollTestMember(ctx,env);
        if (!member.is_active) return claimError("member_inactive",403);
        const owner = ctx.member.status === "creator";
        const reviewer = owner || member.role === "admin";
        const actor = ctx.actorId;
        if (path === "/api/claims/search" || path === "/api/claims/recover") {
            // Never offer a group directory. Match an exact fictional name and DOB.
            let surname, first;
            try { surname = cleanPersonName(body.surname); first = cleanPersonName(body.first_name); }
            catch { return claimError("invalid_name"); }
            if (!isTestPersonName(surname) || !isTestPersonName(first)) return claimError("test_data_only");
            if (!validBirthDate(body.birth_date)) return claimError("invalid_date");
            if(path==="/api/claims/recover"){
                if(owner)return claimError("access_denied",403);
                return await claimRpc(ctx,{p_action:"submit",p_surname:surname,p_first:first,p_birth:body.birth_date},env,false,true);
            }
            if (await readOwnProfile(ctx,env)) return claimError("claim_self_profile_exists",409);
            const query = "?select=person_id,chat_id,surname,first_name,birth_date,telegram_user_id,status" +
                "&chat_id=eq." + ctx.chatId + "&surname=eq." + encodeURIComponent(surname) +
                "&first_name=eq." + encodeURIComponent(first) + "&birth_date=eq." + body.birth_date +
                "&status=eq.alive&telegram_user_id=is.null&limit=2";
            const rows = await (await db(env,query,{},"oila_people")).json();
            if (!Array.isArray(rows) || rows.length > 2 || rows.some(r => !relativeUuid(r.person_id) ||
                Number(r.chat_id)!==ctx.chatId || r.telegram_user_id!==null || r.status!=="alive" ||
                r.surname!==surname || r.first_name!==first || r.birth_date!==body.birth_date)) throw Error("invalid_target");
            if (rows.length > 1) return claimError("claim_ambiguous",409);
            return claimOk({targetId:rows[0]?.person_id || null});
        }
        if (path === "/api/claims/submit") {
            if (!relativeUuid(body.targetId)) return claimError("invalid_target");
            return await claimRpc(ctx,{p_target_person_id:body.targetId},env);
        }
        if (path === "/api/claims/mine") {
            const rows = await claimRows(ctx,"&requester_telegram_user_id=eq." + actor +
                "&order=created_at.desc,request_id.desc",1,env);
            const r = rows[0];
            if (r && Number(r.requester_telegram_user_id)!==actor) throw Error("invalid_actor");
            return claimOk({canReview:reviewer,claim:r ? {requestId:r.request_id,status:r.status,createdAt:r.created_at,recovery:r.recovery_from!==null}:null});
        }
        if (path === "/api/claims/review") {
            if (!reviewer) return claimError("access_denied",403);
            const cursor = body.cursor ?? null;
            if (cursor!==null && !relativeUuid(cursor)) return claimError("invalid_cursor");
            const rows = await claimRows(ctx,(owner?"":"&recovery_from=is.null")+"&status=eq.pending&order=request_id.asc" +
                (cursor ? "&request_id=gt."+cursor : ""),9,env);
            if (rows.some(r=>r.status!=="pending" || (!owner && r.recovery_from!==null))) throw Error("invalid_queue");
            const page = rows.slice(0,8);
            const claims = await Promise.all(page.map(async r=>{
                const id = Number(r.requester_telegram_user_id);
                const q = "?select=person_id,chat_id,surname,first_name,birth_date,telegram_user_id,status" +
                    "&chat_id=eq."+ctx.chatId+"&person_id=eq."+r.target_person_id+
                    "&telegram_user_id="+(r.recovery_from===null?"is.null":"eq."+Number(r.recovery_from))+"&status=eq.alive&limit=1";
                const [targets,user] = await Promise.all([
                    db(env,q,{},"oila_people").then(res=>res.json()),liveClaimUser(ctx,id,env).catch(()=>null)]);
                const t = targets[0];
                const available = t && t.person_id===r.target_person_id && Number(t.chat_id)===ctx.chatId &&
                    (r.recovery_from===null?t.telegram_user_id===null:Number(t.telegram_user_id)===Number(r.recovery_from)) && t.status==="alive" && validBirthDate(t.birth_date) &&
                    typeof t.surname==="string" && typeof t.first_name==="string" &&
                    isTestPersonName(t.surname) && isTestPersonName(t.first_name);
                return {requestId:r.request_id,createdAt:r.created_at,own:id===actor,
                    requesterId:id,requesterName:user ? [user.first_name,user.last_name].filter(Boolean).join(" ").slice(0,140):"",
                    target:available ? {surname:t.surname,first_name:t.first_name,birth_date:t.birth_date}:null,
                    recoveryFrom:r.recovery_from===null?null:Number(r.recovery_from),
                    canApprove:!!available && !!user && id!==actor && (r.recovery_from===null ||
                        (owner && Date.now()-Date.parse(r.created_at)<86400000))};
            }));
            return claimOk({claims,nextCursor:rows.length>8?page.at(-1).request_id:null});
        }
        if (path === "/api/claims/decide") {
            const {decision,requestId} = body;
            if (!relativeUuid(requestId) || !["approved","rejected","cancelled"].includes(decision))
                return claimError("invalid_claim");
            const cancel = decision==="cancelled";
            if (!cancel && !reviewer) return claimError("access_denied",403);
            const [r] = await claimRows(ctx,"&request_id=eq."+requestId+
                (cancel?"&requester_telegram_user_id=eq."+actor:""),1,env);
            if (!r || r.request_id!==requestId) return claimError("claim_unavailable",409);
            const id = Number(r.requester_telegram_user_id);
            if (cancel !== (id===actor)) return claimError("access_denied",403);
            const approving = decision==="approved";
            if(r.recovery_from!==null){
                if(!cancel && !owner)return claimError("access_denied",403);
                const old=Number(r.recovery_from);
                if(approving){
                    if(body.confirmRecovery!==true || body.oldId!==old || body.newId!==id)
                        return claimError("claim_unavailable",409);
                    const [requester,reviewerLive]=await Promise.all([
                        liveClaimUser(ctx,id,env),telegram(env,"getChatMember",{chat_id:ctx.chatId,user_id:actor})
                    ]);
                    if(!requester || reviewerLive?.status!=="creator" || reviewerLive.user?.id!==actor)
                        return claimError("access_denied",403);
                }
                return await claimRpc(ctx,{p_action:decision,p_request:requestId,p_old:old,p_new:id,
                    p_live_owner:owner,p_live_new:approving},env,true,true);
            }
            if(body.confirmRecovery===true)return claimError("claim_unavailable",409);
            if (approving && !(await liveClaimUser(ctx,id,env))) return claimError("claim_requester_inactive",403);
            return await claimRpc(ctx,{p_request_id:requestId,p_decision:decision,p_actor_is_live_owner:owner,
                p_checked_requester_id:id,p_requester_is_live_member:approving},env,true);
        }
        return claimError("not_found",404);
    } catch {
        console.warn("OILA_CLAIM: request_failed");
        return claimError("unavailable",503);
    }
}

function openingKeyboard(buttonUrl) {
    return { inline_keyboard: [[{ text: "📂 Oçiş", url: buttonUrl }]] };
}

function groupReply(chatId, text, buttonUrl = null) {
    return json({
        method: "sendMessage",
        chat_id: chatId,
        text,
        disable_notification: true,
        ...(buttonUrl ? { reply_markup: openingKeyboard(buttonUrl) } : {})
    });
}

const GROUP_WELCOME = "🌳 Oila sinov guruhiga xuş kelibsiz!\n\nIlovani oçiş uçun tugmani bosing.";
const PIN_PERMISSION_HINT = "📌 Tugmani mahkamlaş uçun botga xabarlarni mahkamlaş huquqini bering. Söng /oila buyruğini qayta yuboring.";

function isOpeningPin(pinned, chatId, url, env) {
    // Never reuse a different bot's or a user's message, or a different group link.
    const button = pinned?.reply_markup?.inline_keyboard?.[0]?.[0];
    return pinned?.chat?.id === chatId &&
        pinned?.from?.id === botId(env) &&
        pinned?.text === GROUP_WELCOME &&
        Number.isSafeInteger(pinned.message_id) && pinned.message_id > 0 &&
        button?.url === url && button?.text === "📂 Oçiş";
}

async function publishGroupOpening(chat, bot, link, env) {
    const chatId = chat.id;
    const buttonUrl = "https://t.me/islomovlarbot?startapp=" + link;

    // getChat reports the latest pinned message. Avoid posting another identical
    // opening button if that message is ours and already pinned.
    if (isOpeningPin(chat.pinned_message, chatId, buttonUrl, env)) {
        console.info("OILA_GROUP: already_pinned");
        return groupReply(chatId, "📌 Oila ilovasini oçiş tugmasi allaqaçon mahkamlangan.");
    }

    // An activated group can still use the app if the bot cannot pin messages.
    if (bot.can_pin_messages !== true) {
        console.warn("OILA_GROUP: pin_permission_missing");
        return groupReply(chatId, GROUP_WELCOME + "\n\n" + PIN_PERMISSION_HINT, buttonUrl);
    }

    // Use sendMessage directly: a webhook reply cannot give us its message_id.
    const sent = await telegram(env, "sendMessage", {
        chat_id: chatId,
        text: GROUP_WELCOME,
        reply_markup: openingKeyboard(buttonUrl),
        disable_notification: true
    });
    if (sent?.chat?.id !== chatId || !Number.isSafeInteger(sent?.message_id) || sent.message_id <= 0) {
        throw new Error("opening_message_response");
    }

    try {
        const pinned = await telegram(env, "pinChatMessage", {
            chat_id: chatId,
            message_id: sent.message_id,
            disable_notification: true
        });
        if (pinned !== true) throw new Error("pin_response");
        console.info("OILA_GROUP: pinned");
        return new Response("OK");
    } catch {
        // The opening button has already been sent; do not send another copy.
        // Do not unpin other messages or roll back the activated group.
        console.warn("OILA_GROUP: pin_failed");
        return groupReply(chatId, "⚠️ Oila tugmasi yuborildi, lekin xabar mahkamlanmadi. Bot huquqlarini tekşiring yoki xabarni qölda mahkamlang.");
    }
}

async function welcomeNewMembers(message, env) {
    const chat = message.chat;
    const members = message.new_chat_members;
    if (!isGroupId(chat.id) || !isTestTitle(chat.title) ||
        !members.some(user => user?.is_bot === false && Number.isSafeInteger(user.id) && user.id > 0) ||
        !Number.isSafeInteger(message.date) || Math.abs(Date.now()/1000 - message.date) >= 300) {
        return new Response("OK");
    }
    try {
        const row = await getGroupRow(chat.id, env);
        if (Number(row?.chat_id) !== chat.id || row?.is_active !== true) return new Response("OK");
        const bot = await telegram(env, "getChatMember", {chat_id: chat.id, user_id: botId(env)});
        if (bot?.status !== "administrator") return new Response("OK");
        const link = await createGroupLink(chat.id, env);
        // A single service message may contain several people. Leave the pin untouched.
        return groupReply(chat.id, "🌳 Guruhimizga xuş kelibsiz!\n\nOila ilovasini oçiş uçun quyidagi tugmani bosing.",
            "https://t.me/islomovlarbot?startapp=" + link);
    } catch {
        console.warn("OILA_GROUP: welcome_failed");
        return new Response("Retry", {status: 503});
    }
}

async function activateTestGroup(message, env) {
    const chatId = message.chat.id;
    if (!isGroupId(chatId)) return new Response("OK");
    if (!isTestTitle(message.chat.title)) {
        return groupReply(chatId, "Hozirça faqat Oila TEST nomli sinov guruhlarida işlaymiz.");
    }
    const userId = message.from?.id;
    if (!Number.isSafeInteger(userId) || userId <= 0 || message.from.is_bot || message.sender_chat) {
        return groupReply(chatId, "Guruh egasi buyruqni öz nomidan yuborişi kerak.");
    }

    try {
        const bot = await telegram(env, "getChatMember", {
            chat_id: chatId, user_id: botId(env)
        });
        if (bot?.status !== "administrator") {
            return groupReply(chatId, "Oila botini guruh administratori qiling.");
        }
        const owner = await telegram(env, "getChatMember", { chat_id: chatId, user_id: userId });
        if (owner?.status !== "creator") {
            return groupReply(chatId, "Guruhni faqat uning egasi faollastira oladi.");
        }
        const chat = await telegram(env, "getChat", { chat_id: chatId });
        if (chat?.id !== chatId || !["group", "supergroup"].includes(chat.type) || !isTestTitle(chat.title)) {
            return groupReply(chatId, "Faqat sinov guruhini faollastiriş mumkin.");
        }

        // Validate configuration and generate the link before making any database write.
        const link = await createGroupLink(chatId, env);
        if (!await ensureTestGroup(chatId, chat.title, env)) {
            return groupReply(chatId, "Guruh faol emas.");
        }

        console.info("OILA_GROUP: activated");
        return await publishGroupOpening(chat, bot, link, env);
    } catch {
        console.warn("OILA_GROUP: activation_failed");
        return groupReply(chatId, "Guruhni faollastirib bölmadi. Keyinroq qayta urinib köring.");
    }
}

export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        if (request.method === "GET" && url.pathname === "/") {
            return json({ service: "Oila API", mode: "recovery_test" });
        }

        if (["/api/auth", "/api/admin/list", "/api/admin/role", "/api/admin/access", "/api/profile/get", "/api/profile/save",
            "/api/profile/photo/get", "/api/profile/photo/save",
            "/api/relatives/add", "/api/relatives/list", "/api/relatives/contacts", "/api/relatives/card", "/api/relatives/edit", "/api/relatives/photo/save", ...CLAIM_ROUTES].includes(url.pathname)) {
            const trusted = request.headers.get("Origin") === APP_ORIGIN;
            if (!trusted) {
                rejectAuth("origin_denied");
                return json({ authenticated: false }, 403);
            }

            if (request.method === "OPTIONS") {
                return new Response(null, {
                    status: 204,
                    headers: {
                        "Access-Control-Allow-Origin": APP_ORIGIN,
                        "Access-Control-Allow-Methods": "POST, OPTIONS",
                        "Access-Control-Allow-Headers": "Content-Type",
                        "Access-Control-Max-Age": "300",
                        "Vary": "Origin"
                    }
                });
            }

            if (request.method !== "POST") {
                return json({ authenticated: false }, 405, true);
            }
            const bodyLimit = ["/api/profile/photo/save","/api/relatives/photo/save"].includes(url.pathname) ?
                MAX_PHOTO_BASE64 + 20000 : 20000;
            let bytes;
            try {
                bytes = await readBoundedBytes(request, bodyLimit);
            } catch (error) {
                return json({ authenticated: false, error: error.message === "body_too_large" ?
                    "body_too_large" : "invalid_body" }, error.message === "body_too_large" ? 413 : 400, true);
            }
            try {
                const payload = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
                const identity = await validateTelegram(payload?.initData, env.TELEGRAM_BOT_TOKEN);
                if (!identity) return json({ authenticated: false }, 401, true);

                if (CLAIM_ROUTES.includes(url.pathname)) return await claimApi(identity, payload, url.pathname, env);
                if (url.pathname.startsWith("/api/profile/")) return await profileApi(identity, payload, url.pathname, env);
                if (url.pathname.startsWith("/api/relatives/")) return await relativeApi(identity, payload, url.pathname, env);
                if (url.pathname !== "/api/auth") return await adminApi(identity, payload, url.pathname, env);
                const group = await resolveGroup(identity, env);
                return json({ authenticated: true, ...group }, 200, true);
            } catch {
                rejectAuth("verification_exception");
                return json({ authenticated: false }, 401, true);
            }
        }

        if (request.method === "POST" && url.pathname === "/telegram/webhook") {
            if (!equal(request.headers.get("X-Telegram-Bot-Api-Secret-Token"),
                env.WEBHOOK_SECRET)) {
                return new Response("Forbidden", { status: 403 });
            }
            let update;
            try {
                update = await request.json();
            } catch {
                return new Response("Bad request", { status: 400 });
            }
            const message = update?.message;
            if (["group", "supergroup"].includes(message?.chat?.type) &&
                Array.isArray(message.new_chat_members)) {
                return welcomeNewMembers(message, env);
            }


            if (message?.chat?.type === "private" &&
                /^\/start(?:@islomovlarbot)?(?:\s|$)/i.test(message.text || "") &&
                Math.abs(Date.now() / 1000 - message.date) < 300) {
                return json({
                    method: "sendMessage",
                    chat_id: message.chat.id,
                    reply_markup: { remove_keyboard: true },
                    text: "🌳 Assalomu alaykum!\n\nOila botiga xuş kelibsiz!\nIlovani oçiş uçun 📂 Oçiş tugmasini bosing."
                });
            }
            if (["group", "supergroup"].includes(message?.chat?.type) &&
                /^\/oila(?:@islomovlarbot)?(?:\s|$)/i.test(message.text || "") &&
                Math.abs(Date.now() / 1000 - message.date) < 300) {
                return activateTestGroup(message, env);
            }
            return new Response("OK");
        }

        return new Response("Not found", { status: 404 });
    }
};
