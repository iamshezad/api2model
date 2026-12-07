const WORDS = [
  "lorem",
  "ipsum",
  "dolor",
  "sit",
  "amet",
  "consectetur",
  "adipiscing",
  "elit",
  "sed",
  "do",
  "eiusmod",
  "tempor",
  "incididunt",
  "ut",
  "labore",
  "et",
  "dolore",
  "magna",
  "aliqua",
  "enim",
  "ad",
  "minim",
  "veniam",
  "quis",
  "nostrud",
  "exercitation",
  "ullamco",
  "laboris",
  "nisi",
  "aliquip",
  "ex",
  "ea",
  "commodo",
  "consequat",
  "duis",
  "aute",
  "irure",
  "in",
  "reprehenderit",
  "voluptate",
  "velit",
  "esse",
  "cillum",
  "fugiat",
  "nulla",
  "pariatur",
  "excepteur",
  "sint",
  "occaecat",
  "cupidatat",
  "non",
  "proident",
  "sunt",
  "culpa",
  "qui",
  "officia",
  "deserunt",
  "mollit",
  "anim",
  "id",
  "est",
  "laborum",
];

function sentence(wordCount: number): string {
  const parts: string[] = [];
  for (let i = 0; i < wordCount; i++) {
    parts.push(WORDS[Math.floor(Math.random() * WORDS.length)]!);
  }
  const s = parts.join(" ");
  return s.charAt(0).toUpperCase() + s.slice(1) + ".";
}

export function processLorem(
  input: string,
  mode: string
): { output: string; error?: string } {
  const n = Math.min(
    50,
    Math.max(1, Number.parseInt(input.trim() || "3", 10) || 3)
  );

  if (mode === "paragraphs") {
    const paras = Array.from({ length: n }, () =>
      Array.from({ length: 3 + Math.floor(Math.random() * 3) }, () =>
        sentence(8 + Math.floor(Math.random() * 8))
      ).join(" ")
    );
    return { output: paras.join("\n\n") };
  }
  if (mode === "words") {
    return {
      output: Array.from(
        { length: n },
        () => WORDS[Math.floor(Math.random() * WORDS.length)]
      ).join(" "),
    };
  }
  if (mode === "sentences") {
    return {
      output: Array.from({ length: n }, () =>
        sentence(8 + Math.floor(Math.random() * 8))
      ).join(" "),
    };
  }
  return { output: "", error: `Unknown mode: ${mode}` };
}
