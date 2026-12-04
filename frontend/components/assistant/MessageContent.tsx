"use client";

import React from "react";

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={idx}
          className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[13px] text-foreground border border-border/60"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={idx} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function MessageContent({ content }: { content: string }) {
  const blocks = content.split(/(```[\s\S]*?```)/g).filter(Boolean);

  return (
    <div className="space-y-3 text-[15px] leading-[26px] text-foreground">
      {blocks.map((block, bIdx) => {
        if (block.startsWith("```") && block.endsWith("```")) {
          const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, "");
          return (
            <pre
              key={bIdx}
              className="overflow-x-auto rounded-[var(--radius-md)] border border-border bg-surface-2 p-3 font-mono text-xs leading-5 text-foreground"
            >
              <code>{inner}</code>
            </pre>
          );
        }

        const lines = block.split("\n");
        const elements: React.ReactNode[] = [];
        let i = 0;

        while (i < lines.length) {
          const line = lines[i];
          const trimmed = line.trim();

          if (!trimmed) {
            i += 1;
            continue;
          }

          // Markdown table
          if (
            trimmed.startsWith("|") &&
            i + 1 < lines.length &&
            /^\|?[\s:-]+\|/.test(lines[i + 1].trim())
          ) {
            const headerCells = trimmed
              .replace(/^\|/, "")
              .replace(/\|$/, "")
              .split("|")
              .map((c) => c.trim());
            i += 2; // skip header + separator
            const rows: string[][] = [];
            while (i < lines.length && lines[i].trim().startsWith("|")) {
              rows.push(
                lines[i]
                  .trim()
                  .replace(/^\|/, "")
                  .replace(/\|$/, "")
                  .split("|")
                  .map((c) => c.trim())
              );
              i += 1;
            }
            elements.push(
              <div
                key={`tbl-${bIdx}-${i}`}
                className="overflow-x-auto rounded-[var(--radius-md)] border border-border"
              >
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="bg-surface-2 text-muted-foreground">
                    <tr>
                      {headerCells.map((h, hi) => (
                        <th
                          key={hi}
                          className="border-b border-border px-3 py-2 font-semibold"
                        >
                          {renderInline(h)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, ri) => (
                      <tr
                        key={ri}
                        className="border-b border-border last:border-b-0"
                      >
                        {row.map((cell, ci) => (
                          <td key={ci} className="px-3 py-2">
                            {renderInline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
            continue;
          }

          // Unordered list
          if (/^[-*]\s+/.test(trimmed)) {
            const items: string[] = [];
            while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
              items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
              i += 1;
            }
            elements.push(
              <ul
                key={`ul-${bIdx}-${i}`}
                className="list-disc space-y-1 pl-5 text-[15px] leading-[26px]"
              >
                {items.map((item, idx) => (
                  <li key={idx}>{renderInline(item)}</li>
                ))}
              </ul>
            );
            continue;
          }

          // Ordered list
          if (/^\d+\.\s+/.test(trimmed)) {
            const items: string[] = [];
            while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
              items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
              i += 1;
            }
            elements.push(
              <ol
                key={`ol-${bIdx}-${i}`}
                className="list-decimal space-y-1 pl-5 text-[15px] leading-[26px]"
              >
                {items.map((item, idx) => (
                  <li key={idx}>{renderInline(item)}</li>
                ))}
              </ol>
            );
            continue;
          }

          // Heading
          if (/^#{1,3}\s+/.test(trimmed)) {
            const text = trimmed.replace(/^#{1,3}\s+/, "");
            elements.push(
              <h4
                key={`h-${bIdx}-${i}`}
                className="text-sm font-semibold text-foreground pt-1"
              >
                {renderInline(text)}
              </h4>
            );
            i += 1;
            continue;
          }

          // Paragraph
          elements.push(
            <p key={`p-${bIdx}-${i}`} className="m-0">
              {renderInline(trimmed)}
            </p>
          );
          i += 1;
        }

        return (
          <React.Fragment key={bIdx}>
            {elements}
          </React.Fragment>
        );
      })}
    </div>
  );
}
