const safeData = (data) => {
  if (!data) return null;
  try {
    return JSON.parse(JSON.stringify(data));
  } catch {
    return null;
  }
};

module.exports = safeData;