import crypto from "crypto";
import StemPassAttendee from "@/app/api/model/stempassAttendee.model";
import StemPassEvent from "@/app/api/model/stempassEvent.model";
import StemPassTag from "@/app/api/model/stempassTag.model";

type MinewResponse = { code?: number; msg?: string; message?: string; data?: any; items?: any[]; totalNum?: number };

export const getMinewIntegration = async (_organizationId?: string) => {
  return {
    baseUrl: process.env.ESL_BASE_URL || "https://cloud.minewesl.com/apis",
    username: process.env.ESL_USERNAME || "",
    password: process.env.ESL_PASSWORD || "",
    storeId: process.env.ESL_STORE_ID || "",
    templateIdA: process.env.ESL_TEMPLATE_ID_A || "",
    templateIdB: process.env.ESL_TEMPLATE_ID_B || "",
    templateMapA: {
      "25": process.env.ESL_TEMPLATE_25_A || "",
      "42": process.env.ESL_TEMPLATE_42_A || "",
      "46": process.env.ESL_TEMPLATE_46_A || "",
      "48": process.env.ESL_TEMPLATE_48_A || "",
      "49": process.env.ESL_TEMPLATE_49_A || "",
      "50": process.env.ESL_TEMPLATE_50_A || "",
    } as Record<string, string>,
    templateMapB: {
      "25": process.env.ESL_TEMPLATE_25_B || "",
    } as Record<string, string>,
    enabled: process.env.ESL_ENABLED
      ? process.env.ESL_ENABLED === "true"
      : Boolean(process.env.ESL_USERNAME && process.env.ESL_PASSWORD),
  };
};

const getTemplatesForTag = (tag: any, integration: any) => {
  const screenSize = String(tag.providerMetadata?.screenSize || "");
  const templateIdA = integration.templateMapA?.[screenSize] || integration.templateIdA;
  const templateIdB = integration.templateMapB?.[screenSize] || integration.templateIdB;
  return { screenSize, templateIdA, templateIdB };
};

const buildMinewGoodsMap = (payload: any, screenSize: string) => {
  if (screenSize === "25") {
    const sponsorFields = Object.fromEntries(
      Array.from({ length: 6 }, (_, index) => [
        `75SPONSORS${index + 1}`,
        String(payload.sponsorImages?.[index] || "").trim(),
      ]).filter(([, value]) => Boolean(value))
    );
    if (payload.displayMode === "event") {
      return {
        id: payload.id,
        "333T1": `${payload.eventName} - Programme`,
        "333T2": payload.programme || payload.eventSummary || "Programme outline not provided",
        "333T3": payload.highlights || `${payload.startDateTime} to ${payload.endDateTime}`,
        "333T4": payload.instructions || "Event instructions not provided",
        "333T5": `${payload.venue}${payload.supportContact ? ` - ${payload.supportContact}` : ""}`,
        ...sponsorFields,
      };
    }
    return {
      id: payload.id,
      "333T1": payload.name,
      "333T2": payload.email || "",
      "333T3": payload.eventName,
      "333T4": payload.team || payload.company || "",
      "333T5": `${payload.venue} - ${new Date(payload.startDateTime).toLocaleString("en-GB")}`,
      ...sponsorFields,
    };
  }
  return { ...payload };
};

const minewRequest = async (
  baseUrl: string,
  path: string,
  token: string,
  options: RequestInit = {}
): Promise<MinewResponse> => {
  const response = await fetch(`${baseUrl.replace(/\/$/, "")}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json;charset=utf-8", token, ...(options.headers || {}) },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.code !== 200) {
    throw new Error(data.msg || data.message || `Minew API returned ${response.status}`);
  }
  return data;
};

export const loginToMinew = async (integration: any) => {
  const response = await fetch(`${String(integration.baseUrl).replace(/\/$/, "")}/action/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json;charset=utf-8" },
    body: JSON.stringify({
      username: integration.username,
      password: crypto.createHash("md5").update(String(integration.password)).digest("hex"),
    }),
  });
  const data: MinewResponse = await response.json().catch(() => ({}));
  if (!response.ok || data.code !== 200 || !data.data?.token) {
    throw new Error(data.msg || data.message || "Minew login failed");
  }
  return String(data.data.token);
};

export const uploadMinewImage = async (file: File, organizationId: string) => {
  const integration = await getMinewIntegration(organizationId);
  if (!integration.enabled || !integration.username || !integration.password) {
    throw new Error("Minew integration is not configured");
  }
  const token = await loginToMinew(integration);
  const form = new FormData();
  form.append("file", file, file.name || `event-image-${Date.now()}.png`);
  form.append("storeId", integration.storeId);
  const response = await fetch(
    `${String(integration.baseUrl).replace(/\/$/, "")}/esl/file/imageUpload?type=2`,
    { method: "POST", headers: { token }, body: form }
  );
  const result: MinewResponse = await response.json().catch(() => ({}));
  const path = result.data?.fullPath;
  if (!response.ok || result.code !== 200 || !path) {
    throw new Error(result.msg || result.message || "Minew image upload failed");
  }
  return { path: String(path), fileName: result.data?.fileName || file.name };
};

export const fetchMinewStores = async (integration: any, token: string) => {
  const result = await minewRequest(integration.baseUrl, "/esl/store/list?active=1", token);
  return Array.isArray(result.data) ? result.data : [];
};

export const fetchMinewTags = async (integration: any) => {
  const token = await loginToMinew(integration);
  let storeId = integration.storeId;
  if (!storeId) {
    const stores = await fetchMinewStores(integration, token);
    if (stores.length !== 1) throw new Error("Set ESL_STORE_ID because the Minew account does not have exactly one active store");
    storeId = stores[0].id;
  }

  const items: any[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const query = new URLSearchParams({
      page: String(page),
      size: "100",
      storeId: String(storeId),
      type: "1",
    });
    const result = await minewRequest(integration.baseUrl, `/esl/label/cascadQuery?${query}`, token);
    items.push(...(result.items || []));
    totalPages = Math.max(1, Number((result as any).totalPage || 1));
    page += 1;
  } while (page <= totalPages);

  return { storeId: String(storeId), items };
};

export const buildTagPayload = async (tag: any) => {
  if (tag.displayMode === "event") {
    const event: any = await StemPassEvent.findById(tag.eventId).lean();
    if (!event) throw new Error("The event display tag is missing its event");
    const instructionParts = [
      event.tagContent?.instructions?.arrival,
      event.tagContent?.instructions?.checkIn,
      event.tagContent?.instructions?.navigation,
    ].filter(Boolean);
    return {
      displayMode: "event",
      id: tag.providerDataId || `${event._id.toString()}-programme`,
      eventName: event.name,
      venue: event.venue,
      startDateTime: new Date(event.startDateTime).toLocaleString("en-GB"),
      endDateTime: new Date(event.endDateTime).toLocaleString("en-GB"),
      eventSummary: event.tagContent?.outline?.summary || event.description || "",
      programme: event.tagContent?.outline?.programme || "",
      highlights: event.tagContent?.outline?.highlights || "",
      instructions: instructionParts.join(" | "),
      supportContact: event.tagContent?.instructions?.supportContact || "",
      sponsorImages: event.tagContent?.sponsorImages || [],
    };
  }
  const [attendee, event] = await Promise.all([
    StemPassAttendee.findById(tag.attendeeId).lean() as Promise<any>,
    StemPassEvent.findById(tag.eventId).lean() as Promise<any>,
  ]);
  if (!attendee || !event) throw new Error("The tag assignment is missing its attendee or event");

  return {
    id: tag.providerDataId || attendee._id.toString(),
    name: `${attendee.firstName} ${attendee.lastName}`,
    email: attendee.email || "",
    firstName: attendee.firstName,
    lastName: attendee.lastName,
    company: attendee.company || "",
    role: attendee.role || "",
    team: attendee.team || "",
    eventName: event.name,
    venue: event.venue,
    startDateTime: new Date(event.startDateTime).toISOString(),
    endDateTime: new Date(event.endDateTime).toISOString(),
    eventSummary: event.tagContent?.outline?.summary || event.description || "",
    programme: event.tagContent?.outline?.programme || "",
    highlights: event.tagContent?.outline?.highlights || "",
    additionalNotes: event.tagContent?.outline?.additionalNotes || "",
    arrivalInstructions: event.tagContent?.instructions?.arrival || "",
    checkInInstructions: event.tagContent?.instructions?.checkIn || "",
    navigation: event.tagContent?.instructions?.navigation || "",
    supportContact: event.tagContent?.instructions?.supportContact || "",
    sponsorImages: event.tagContent?.sponsorImages || [],
  };
};

export const syncTag = async (tagId: string, organizationId: string) => {
  const tag: any = await StemPassTag.findOne({ _id: tagId, organizationId });
  if (!tag || (!tag.attendeeId && !(tag.displayMode === "event" && tag.eventId))) throw new Error("Tag is not assigned");
  const payload = await buildTagPayload(tag);
  const integration = await getMinewIntegration(organizationId);

  tag.syncStatus = "pending";
  tag.lastPayload = payload;
  await tag.save();

  const { screenSize, templateIdA, templateIdB } = getTemplatesForTag(tag, integration);
  const required = ["baseUrl", "username", "password", "storeId"];
  if (!integration.enabled || required.some((key) => !integration[key]) || !templateIdA) {
    tag.syncStatus = "not_synced";
    tag.lastSyncError = `Minew integration is disabled or missing URL, login, store, or a template for screen ${screenSize || "unknown"}`;
    await tag.save();
    return { tag, payload, delivered: false };
  }

  try {
    const token = await loginToMinew(integration);
    let goodsMap = buildMinewGoodsMap(payload, screenSize);
    const hasSponsorImages = Object.keys(goodsMap).some(
      (key) => key.startsWith("75SPONSORS") && Boolean(goodsMap[key])
    );
    if (hasSponsorImages) {
      goodsMap = {
        ...goodsMap,
        id: `stempass-image-${Date.now().toString(36)}`,
      };
    }
    const demoIdMap: Record<string, string> = { A: templateIdA };
    if (templateIdB) demoIdMap.B = templateIdB;
    const mac = String(tag.externalId || tag.code).replace(/[^a-fA-F0-9]/g, "").toLowerCase();

    const addGoods = async (map: Record<string, any>) => {
      const response = await fetch(`${String(integration.baseUrl).replace(/\/$/, "")}/esl/goods/addToStore`, {
        method: "POST",
        headers: { "Content-Type": "application/json;charset=utf-8", token },
        body: JSON.stringify({ ...map, storeId: integration.storeId }),
      });
      return { response, result: (await response.json().catch(() => ({}))) as MinewResponse };
    };

    let { response: createResponse, result: createResult } = await addGoods(goodsMap);
    if (!createResponse.ok || (createResult.code !== 200 && createResult.code !== 12011)) {
      throw new Error(createResult.msg || createResult.message || `Minew data creation returned ${createResponse.status}`);
    }

    // Minew does not update an existing object through addToStore. Create a
    // versioned object so refreshed image paths are persisted and queryable.
    if (createResult.code === 12011) {
      goodsMap = {
        ...goodsMap,
        id: `stempass-image-${Date.now().toString(36)}`,
      };
      ({ response: createResponse, result: createResult } = await addGoods(goodsMap));
      if (!createResponse.ok || createResult.code !== 200) {
        throw new Error(createResult.msg || createResult.message || `Minew versioned data creation returned ${createResponse.status}`);
      }
    }

    const storedResult = await minewRequest(
      integration.baseUrl,
      `/esl/goods/singleQuery?storeId=${encodeURIComponent(integration.storeId)}&id=${encodeURIComponent(goodsMap.id)}`,
      token
    );
    const stored = storedResult.data || {};
    for (let index = 1; index <= 6; index += 1) {
      const key = `75SPONSORS${index}`;
      if (goodsMap[key] && stored[key] !== goodsMap[key]) {
        throw new Error(`Minew did not persist image field ${key}`);
      }
    }

    tag.providerDataId = goodsMap.id;
    await tag.save();

    await minewRequest(integration.baseUrl, "/esl/label/updateBindBrush", token, {
      method: "POST",
      body: JSON.stringify({
        storeId: integration.storeId,
        labelMac: mac,
        goodsMap,
        demoIdMap,
        opCode: Number(String(Date.now()).slice(-9)),
      }),
    });

    tag.syncStatus = "synced";
    tag.lastSyncedAt = new Date();
    tag.lastSyncError = "";
    await tag.save();
    return { tag, payload, delivered: true };
  } catch (error) {
    tag.syncStatus = "failed";
    tag.lastSyncError = error instanceof Error ? error.message : "Minew synchronization failed";
    await tag.save();
    return { tag, payload, delivered: false };
  }
};
