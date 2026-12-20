"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { PROGRAMMING_SKILL_DETAILS, PROGRAMMING_SKILLS } from "../lib/programming";

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M4.25 10h11.5m-5-5 5 5-5 5" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <circle cx="8.5" cy="8.5" r="4.75" />
      <path d="m12 12 4 4" />
    </svg>
  );
}

export default function LanguageExplorer() {
  const [query, setQuery] = useState("");
  const languages = useMemo(
    () =>
      PROGRAMMING_SKILLS.map((name) => ({
        name,
        ...PROGRAMMING_SKILL_DETAILS[name],
        href: `/programming/${PROGRAMMING_SKILL_DETAILS[name].slug}`,
      })),
    []
  );
  const visibleLanguages = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return languages;
    }

    return languages.filter((language) =>
      language.name.toLowerCase().includes(normalizedQuery)
    );
  }, [languages, query]);

  return (
    <div className="language-explorer">
      <div className="language-search-row">
        <label className="language-search" htmlFor="language-search">
          <SearchIcon />
          <span className="sr-only">Search programming languages</span>
          <input
            id="language-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search languages..."
            autoComplete="off"
          />
        </label>
        <span className="language-result-count" aria-live="polite">
          {visibleLanguages.length} <span>{visibleLanguages.length === 1 ? "language" : "languages"}</span>
        </span>
      </div>

      {visibleLanguages.length > 0 ? (
        <div className="language-grid">
          {visibleLanguages.map((language) => {
            const index = languages.findIndex((item) => item.name === language.name);
            return (
              <Link className="language-card" href={language.href} key={language.name}>
                <div className="language-icon">
                  <Image
                    className="language-logo"
                    src={language.logo}
                    alt=""
                    width={language.width}
                    height={language.height}
                    sizes="(max-width: 760px) 26px, 30px"
                  />
                </div>
                <div className="language-card-copy">
                  <span className="language-index">0{index + 1} / LANGUAGE</span>
                  <h3>{language.name}</h3>
                </div>
                <span className="language-arrow" aria-hidden="true"><ArrowIcon /></span>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="language-empty-state" role="status">
          <SearchIcon />
          <h3>No matching language</h3>
          <p>Try another name or clear the search to see all languages.</p>
          <button type="button" onClick={() => setQuery("")}>Clear search</button>
        </div>
      )}
    </div>
  );
}
