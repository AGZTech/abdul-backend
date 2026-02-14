module.exports.parseQueryStringToObject = (query) => {
  if (Object.keys(query).length == 0) {
    return {
      limit: 100,
      page: 1,
      search: null,
      filters: {},
      include: "",
    };
  }

  const result = {};

  // Iterate over query parameters
  for (const [key, value] of Object.entries(query)) {
    // Handle special cases for limit and page - extract numeric values
    if (key === 'limit' || key === 'page') {
      // If value is already a number or numeric string, use it
      const numValue = parseInt(value, 10);
      result[key] = isNaN(numValue) ? (key === 'limit' ? 10 : 1) : numValue;
      continue;
    }

    // Handle filters - try to parse as JSON
    if (key === 'filters' && typeof value === 'string') {
      try {
        result[key] = JSON.parse(value);
      } catch (e) {
        result[key] = {};
      }
      continue;
    }

    // Handle search - try to parse as JSON
    if (key === 'search' && typeof value === 'string') {
      try {
        result[key] = JSON.parse(value);
      } catch (e) {
        result[key] = value;
      }
      continue;
    }

    // Handle nested keys using dot notation (e.g., "filters.companyId")
    if (key.includes('.')) {
      const keys = key.split('.');
      keys.reduce((acc, k, index) => {
        if (index === keys.length - 1) {
          acc[k] = value;
        } else {
          acc[k] = acc[k] || {};
        }
        return acc[k];
      }, result);
    } else {
      // Simple key-value pair
      result[key] = value;
    }
  }

  console.log("Parsed query params:", result);

  return result;
};

module.exports.parseQueryStringToObjectt = (query) => {
  const parsed = {};

  for (const [key, value] of Object.entries(query)) {
    if (key === "filters" && typeof value === "string") {
      try {
        // Handle the filters JSON string properly
        let filtersValue = value;

        // Remove any extra escaping if present
        if (filtersValue.includes('\\"')) {
          filtersValue = filtersValue.replace(/\\"/g, '"');
        }

        // Remove outer quotes if present
        if (filtersValue.startsWith('"') && filtersValue.endsWith('"')) {
          filtersValue = filtersValue.slice(1, -1);
        }

        // Parse the JSON string
        parsed[key] = JSON.parse(filtersValue);
        console.log(
          "✅ SUCCESS: Parsed filters:",
          JSON.stringify(parsed[key], null, 2)
        );
      } catch (error) {
        console.error("❌ ERROR parsing filters:", error);
        console.error("Raw filters value:", value);
        parsed[key] = {}; // Default to empty object on error
      }
    } else {
      parsed[key] = value;
    }
  }

  return parsed;
};
module.exports.isGarbageName = (name) => {
  const isTooShort = name.length < 3;
  const isTooLong = name.length > 50;
  const containsOnlyNumbers = /^[0-9]+$/.test(name);
  const containsSpecialCharacters = /[^a-zA-Z\s]/.test(name);

  return (
    isTooShort || isTooLong || containsOnlyNumbers || containsSpecialCharacters
  );
};
module.exports.isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

module.exports.isValidPhone = (phone) => {
  const phoneRegex = /^[0-9]{10}$/;
  return phoneRegex.test(phone);
};

module.exports.normalizeHeaders = (data) => {
  if (data.length === 0) return data;

  // Collect all unique headers across all rows
  const allHeaders = Array.from(
    new Set(data.flatMap((row) => Object.keys(row)))
  );

  // Create a normalized header map (lowercase + remove spaces)
  const headerMap = Object.fromEntries(
    allHeaders.map((key) => [key.toLowerCase().trim().replace(/\s+/g, ""), key])
  );

  // Normalize each row
  return data.map((row) =>
    Object.fromEntries(
      Object.entries(headerMap).map(([normalizedKey, originalKey]) => [
        normalizedKey,
        row[originalKey] !== undefined && row[originalKey] !== ""
          ? row[originalKey]
          : null,
      ])
    )
  );
};
