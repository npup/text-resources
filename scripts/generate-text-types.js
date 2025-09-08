#!/usr/bin/env node

import fs from "fs";
import path from "path";

// Read the texts.json file
const textsPath = path.join(process.cwd(), "texts.json");
const outputPath = path.join(process.cwd(), "src", "generated-text-types.ts");

// Parse placeholder parameters from a text string
function extractPlaceholders(text) {
  const placeholders = [];
  const regex = /\{([^}]+)\}/g;
  let match;

  while ((match = regex.exec(text)) !== null) {
    const placeholder = match[1];
    if (placeholder.includes(":")) {
      const [name, type] = placeholder.split(":");
      placeholders.push({ name: name.trim(), type: type.trim() });
    } else {
      placeholders.push({ name: placeholder.trim(), type: "string | number" });
    }
  }

  return placeholders;
}

// Generate TypeScript parameter type for a text entry
function generateParameterType(placeholders) {
  if (placeholders.length === 0) {
    return "";
  }

  const params = placeholders
    .map((p) => {
      const tsType =
        p.type === "number"
          ? "number"
          : p.type === "string"
          ? "string"
          : p.type === "boolean"
          ? "never" // boolean is invalid
          : "string | number";
      return `${p.name}: ${tsType}`;
    })
    .join("; ");

  return `{ ${params} }`;
}

try {
  const textsJson = JSON.parse(fs.readFileSync(textsPath, "utf8"));

  // Generate individual key types with proper parameter inference
  const keyTypes = Object.entries(textsJson)
    .map(([key, value]) => {
      const placeholders = extractPlaceholders(value);
      const paramType = generateParameterType(placeholders);

      return `  "${key}": {
    text: "${value}";
    params: ${paramType || "never"};
    hasParams: ${placeholders.length > 0 ? "true" : "false"};
  }`;
    })
    .join(";\n");

  // Generate the basic definitions type (for backward compatibility)
  const basicDefinitions = Object.entries(textsJson)
    .map(([key, value]) => `  "${key}": "${value}";`)
    .join("\n");

  // Generate TypeScript content with enhanced types
  const output = `// Auto-generated from texts.json - do not edit manually
// Run 'npm run generate-types' to regenerate this file

// Enhanced type definitions with parameter inference
export type TextKeys = {
${keyTypes}
};

// Extract just the key names for autocomplete
export type TextKeyNames = keyof TextKeys;

// Get parameter type for a specific key
export type TextParams<K extends TextKeyNames> = TextKeys[K]['params'];

// Check if a key has parameters
export type HasParams<K extends TextKeyNames> = TextKeys[K]['hasParams'];

// Basic definitions type (for backward compatibility)
export type TextDefinitions = {
${basicDefinitions}
};

// Helper type to get all keys that require parameters
export type KeysWithParams = {
  [K in TextKeyNames]: HasParams<K> extends true ? K : never;
}[TextKeyNames];

// Helper type to get all keys that don't require parameters  
export type KeysWithoutParams = {
  [K in TextKeyNames]: HasParams<K> extends false ? K : never;
}[TextKeyNames];
`;

  // Write the generated file
  fs.writeFileSync(outputPath, output);

  console.log("✅ Enhanced text types generated successfully");
  console.log(`📄 Generated: ${outputPath}`);
  console.log(`🔍 Found ${Object.keys(textsJson).length} text keys`);

  // Show summary of what was generated
  const withParams = Object.entries(textsJson).filter(
    ([_, value]) => extractPlaceholders(value).length > 0
  );
  const withoutParams = Object.entries(textsJson).filter(
    ([_, value]) => extractPlaceholders(value).length === 0
  );

  console.log(`   - ${withoutParams.length} keys without parameters`);
  console.log(`   - ${withParams.length} keys with parameters`);
} catch (error) {
  console.error("❌ Error generating text types:", error.message);
  process.exit(1);
}
