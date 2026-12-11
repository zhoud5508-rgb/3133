# Static Application Security Test Report

**Project:** CareShield HealthTech, TTTN3133 Secure Programming  
**Scan date:** 11 December 2026  
**Scanner:** CareShield lightweight static pattern scanner 1.0.0 (Node.js)  
**Scope:** 18 JavaScript source files under the project `examples/` and `assets/` directories  
**Machine-readable results:** `SAST-FINDINGS.json`

## Summary

The scan evaluated six local rules for hardcoded password-like values, wildcard CORS, `innerHTML`, dynamic evaluation, shell execution and stack-trace responses. It returned six matches. Manual triage found that all six are located in files explicitly named or intended as vulnerable teaching examples. No rule matched the supplied secure demonstration files.

These matches are retained in the vulnerable examples so the project can demonstrate the flaw and its repair. The demo credentials and weak key are fictional and must not be reused. The wildcard CORS and stack-trace response belong only to the vulnerable variants.

| Rule | Matches | Triage |
|---|---:|---|
| `JS-HARDCODED-SECRET` | 3 | Two labeled demo database passwords and one deliberately weak key in a vulnerable sample; rotate/remove before any real deployment. |
| `JS-CORS-WILDCARD` | 2 | Wildcard CORS in vulnerable Flaw 6 samples; secure variants use an origin allowlist. |
| `JS-STACK-TRACE-RESPONSE` | 1 | Stack data in the vulnerable Flaw 5 sample; secure variant uses controlled error handling. |
| `JS-INNERHTML` | 0 | No matches. |
| `JS-DYNAMIC-EVAL` | 0 | No matches. |
| `JS-SHELL-EXEC` | 0 | No matches. |

## Scope and limitations

The scan checks JavaScript/MJS source only. It does not scan dependencies, Git history, configuration files, generated browser bundles, runtime behavior or the full production deployment. The scanner uses line-based regular expressions rather than AST or data-flow analysis, so it can miss issues and may report benign patterns. The results are a quick project SAST aid, not a complete security certification or substitute for a maintained production SAST tool.

Re-run from the project root with `node docs/sast-lite-scanner.mjs` after changing or adding source files. Review every match and perform a second scan after changes.


