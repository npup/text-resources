#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";

// Parse command line arguments
const args = process.argv.slice(2);

// Get directory path from first argument
const sourceDirPath = args[0];
// Validate required parameters
if (!sourceDirPath) {
  console.error(`❌ Ange directory där filen ${DEFINITIONS_FILE_NAME} finns`);
  console.error("Usage: node generate-text-types.js <directory>");
  process.exit(1);
}

const DEFINITIONS_FILE_NAME = "definitions.json";
const GENERATED_FILE_NAME = "generated.ts";
const OUTPUT_DIR_NAME = "public/assets";

// Resolve paths based on directory
const textsSourceDir = path.resolve(process.cwd(), sourceDirPath);
const textsPath = path.join(textsSourceDir, DEFINITIONS_FILE_NAME);
const typesOutputPath = path.join(textsSourceDir, GENERATED_FILE_NAME);
const publicOutputPath = path.resolve(process.cwd(), OUTPUT_DIR_NAME);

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
          ? "never" // boolean is considered invalid
          : "string | number";
      return `${p.name}: ${tsType}`;
    })
    .join("; ");

  return `{ ${params} }`;
}

// Show help if requested
if (args.includes("--help") || args.includes("-h")) {
  console.log(`
Usage: node generate-text-types.js <directory>

Arguments:
  <directory>  Directory containing ${DEFINITIONS_FILE_NAME} (required)

Options:
  --help, -h   Show this help message

Example:
  node generate-text-types.js src/texts

The script will:
- Read ${DEFINITIONS_FILE_NAME} from the specified directory
- Generate ${GENERATED_FILE_NAME} in the same directory
- Copy the entire directory to public/assets
`);
  process.exit(0);
}

try {
  // Check if directory and definitions.json exist
  if (!fs.existsSync(textsSourceDir)) {
    throw new Error(`Directory hittades ej: ${textsSourceDir}`);
  }

  if (!fs.existsSync(textsPath)) {
    throw new Error(`${DEFINITIONS_FILE_NAME} ej funnet i: ${textsSourceDir}`);
  }

  const textsJson = JSON.parse(fs.readFileSync(textsPath, "utf8"));

  // Build entries for TEXTS value (pure values only)
  const textEntries = Object.entries(textsJson)
    .map(([key, value]) => `  "${key}": "${value}"`)
    .join(",\n");

  // Build ParamsMap type mapping (types only, no runtime)
  const paramsMapEntries = Object.entries(textsJson)
    .map(([key, value]) => {
      const placeholders = extractPlaceholders(value);
      const paramType = generateParameterType(placeholders) || "never";
      return `  "${key}": ${paramType};`;
    })
    .join("\n");

  // Generate TypeScript content with value module and derived types
  const output = `/******************************************
/* Autogenererat från ${DEFINITIONS_FILE_NAME}
/* Redigeras EJ manuellt!
******************************************/

const TEXTS = {
${textEntries}
} as const;

type ParamsMap = {
${paramsMapEntries}
};

export type TextKeys = {
  [K in keyof typeof TEXTS]: {
    text: typeof TEXTS[K];
    params: ParamsMap[K];
    hasParams: ParamsMap[K] extends never ? false : true;
  };
};
`;

  // Write the generated TypeScript file
  fs.writeFileSync(typesOutputPath, output);

  // Copy entire directory to public/assets
  // Create the public/assets directory if it doesn't exist
  if (!fs.existsSync(publicOutputPath)) {
    fs.mkdirSync(publicOutputPath, { recursive: true });
  }

  // Copy the entire texts directory to public/assets
  const targetDir = path.join(publicOutputPath, path.basename(textsSourceDir));
  if (fs.existsSync(targetDir)) {
    fs.rmSync(targetDir, { recursive: true, force: true });
  }
  fs.cpSync(textsSourceDir, targetDir, { recursive: true });

  console.log("✅ Skapade typer för textnycklar");
  console.log(`📁 Directory: ${textsSourceDir}`);
  console.log(`📄     Input: ${textsPath}`);
  console.log(`📄 Genererat: ${typesOutputPath}`);
  console.log(
    `
📋 Kopierat till: ${path.join(publicOutputPath, path.basename(textsSourceDir))}`
  );
  console.log(`
🔍 Antal textnycklar funna: ${Object.keys(textsJson).length}`);

  // Sammanfattning
  const withParams = Object.entries(textsJson).filter(
    ([_, value]) => extractPlaceholders(value).length > 0
  );
  const withoutParams = Object.entries(textsJson).filter(
    ([_, value]) => extractPlaceholders(value).length === 0
  );

  console.log(`   - ${withoutParams.length} st. utan parametrar`);
  console.log(`   - ${withParams.length} st. med minst en parameter`);
} catch (error) {
  console.error(
    "❌ Fel vid generering av typer för textnycklar:",
    error.message
  );
  process.exit(1);
}
