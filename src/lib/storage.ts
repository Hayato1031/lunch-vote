import { promises as fs } from "fs";
import path from "path";

export type Group = {
  id: string;
  name: string;
  options: { id: string; name: string }[];
  resultsVisible: boolean;
};

export type DataFile = {
  groups: Group[];
  votes: Record<string, Record<string, number>>; // groupId -> optionId -> count
};

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_PATH = path.join(DATA_DIR, "lunch-data.json");

async function ensureDataFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_PATH);
  } catch {
    const initial: DataFile = { groups: [], votes: {} };
    await fs.writeFile(DATA_PATH, JSON.stringify(initial, null, 2), "utf-8");
  }
}

export async function readData(): Promise<DataFile> {
  await ensureDataFile();
  const raw = await fs.readFile(DATA_PATH, "utf-8");
  try {
    return JSON.parse(raw) as DataFile;
  } catch {
    // Reset if corrupted
    const initial: DataFile = { groups: [], votes: {} };
    await fs.writeFile(DATA_PATH, JSON.stringify(initial, null, 2), "utf-8");
    return initial;
  }
}

export async function writeData(data: DataFile): Promise<void> {
  await ensureDataFile();
  await fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2), "utf-8");
}

export async function createGroup(name: string): Promise<Group> {
  const data = await readData();
  const id = crypto.randomUUID();
  const group: Group = { id, name, options: [], resultsVisible: false };
  data.groups.push(group);
  data.votes[id] = {};
  await writeData(data);
  return group;
}

export async function listGroups(): Promise<Group[]> {
  const data = await readData();
  return data.groups;
}

export async function getGroup(groupId: string): Promise<Group | undefined> {
  const data = await readData();
  return data.groups.find((g) => g.id === groupId);
}

export async function addOption(
  groupId: string,
  optionName: string
): Promise<{ id: string; name: string } | undefined> {
  const data = await readData();
  const group = data.groups.find((g) => g.id === groupId);
  if (!group) return undefined;
  const id = crypto.randomUUID();
  const option = { id, name: optionName };
  group.options.push(option);
  if (!data.votes[groupId]) data.votes[groupId] = {};
  data.votes[groupId][id] = data.votes[groupId][id] ?? 0;
  await writeData(data);
  return option;
}

export async function castVote(
  groupId: string,
  optionId: string
): Promise<{ ok: boolean; message?: string }> {
  const data = await readData();
  const group = data.groups.find((g) => g.id === groupId);
  if (!group) return { ok: false, message: "Group not found" };
  const optionExists = group.options.some((o) => o.id === optionId);
  if (!optionExists) return { ok: false, message: "Option not found" };
  if (!data.votes[groupId]) data.votes[groupId] = {};
  data.votes[groupId][optionId] = (data.votes[groupId][optionId] ?? 0) + 1;
  await writeData(data);
  return { ok: true };
}

export async function setResultsVisible(
  groupId: string,
  visible: boolean
): Promise<{ ok: boolean; message?: string; group?: Group }> {
  const data = await readData();
  const group = data.groups.find((g) => g.id === groupId);
  if (!group) return { ok: false, message: "Group not found" };
  group.resultsVisible = visible;
  await writeData(data);
  return { ok: true, group };
}

export type Summary = {
  group: Group;
  totals: { optionId: string; name: string; count: number }[];
  totalVotes: number;
  topOption?: { optionId: string; name: string; count: number } | null;
  resultsVisible: boolean;
};

export async function getSummary(groupId: string): Promise<Summary | undefined> {
  const data = await readData();
  const group = data.groups.find((g) => g.id === groupId);
  if (!group) return undefined;
  const votes = data.votes[groupId] ?? {};
  const totals = group.options.map((o) => ({
    optionId: o.id,
    name: o.name,
    count: votes[o.id] ?? 0,
  }));
  const totalVotes = totals.reduce((acc, t) => acc + t.count, 0);
  const topOption = totals.length
    ? totals.reduce((max, cur) => (cur.count > max.count ? cur : max), totals[0])
    : null;
  return {
    group,
    totals,
    totalVotes,
    topOption,
    resultsVisible: group.resultsVisible,
  };
}
