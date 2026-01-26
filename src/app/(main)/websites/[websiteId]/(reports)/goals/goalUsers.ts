type GoalUsersResult = {
  convertedUsers: any[];
  allUsers: any[];
  convertedCount?: number;
  allCount?: number;
};

const isNumeric = (value: any) => {
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value === 'string' && value.trim() !== '') return Number.isFinite(Number(value));
  return false;
};

const toNumber = (value: any) => {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return Number(value);
  return undefined;
};

const findByKeys = (data: any, keys: string[], predicate: (value: any) => boolean) => {
  const keySet = new Set(keys);
  const visited = new Set<any>();

  const visit = (value: any): any => {
    if (!value || typeof value !== 'object') return undefined;
    if (visited.has(value)) return undefined;
    visited.add(value);

    if (Array.isArray(value)) {
      for (const item of value) {
        const found = visit(item);
        if (found !== undefined) return found;
      }
      return undefined;
    }

    for (const [key, child] of Object.entries(value)) {
      if (keySet.has(key) && predicate(child)) {
        return child;
      }
      const found = visit(child);
      if (found !== undefined) return found;
    }
    return undefined;
  };

  return visit(data);
};

const findArrayByKeys = (data: any, keys: string[]) => {
  const found = findByKeys(data, keys, Array.isArray);
  return Array.isArray(found) ? found : [];
};

const findNumberByKeys = (data: any, keys: string[]) => {
  const found = findByKeys(data, keys, isNumeric);
  return found !== undefined ? toNumber(found) : undefined;
};

export function getGoalUsers(data: any): GoalUsersResult {
  const convertedUsers = findArrayByKeys(data, [
    'convertedUsers',
    'convertedUserList',
    'convertedUserInfoList',
    'convertedList',
    'converted',
    'numUsers',
  ]);
  const allUsers = findArrayByKeys(data, [
    'allUsers',
    'allUserList',
    'allUserInfoList',
    'allList',
    'all',
    'users',
    'totalUsers',
    'totalUserList',
  ]);
  const convertedCount = findNumberByKeys(data, [
    'numUsers',
    'convertedUsersCount',
    'convertedCount',
    'convertedTotal',
    'convertedNumUsers',
  ]);
  const allCount = findNumberByKeys(data, [
    'totalUsers',
    'allUsersCount',
    'allCount',
    'totalCount',
    'usersCount',
  ]);

  return { convertedUsers, allUsers, convertedCount, allCount };
}

