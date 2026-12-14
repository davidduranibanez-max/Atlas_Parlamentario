#!/usr/bin/env python3
"""Validador determinístico sin dependencias externas para el paquete ODKN v0.4 / OKF v0.3.

Comprueba estructura de `knowledge/`, frontmatter OKF/ODKN, ausencia de frontmatter en
`log.md` e `index.md` de subdirectorios, hashes SHA-256 de activos locales, invariantes
XKOS de crosswalks CSV, sidecars Plane 2 (`.odkn/policy`, `.odkn/access`, `.odkn/drift`)
y enlaces Markdown locales.
"""

from __future__ import annotations

import csv
import hashlib
import json
import re
import sys
from collections import defaultdict
from datetime import date, datetime
from pathlib import Path
from typing import Any

REQUIRED_TYPES = {
    "Dataset",
    "Classification",
    "Crosswalk",
    "Variable",
    "Rule",
    "Attested Computation",
}
VALID_CARDINALITIES = {"1:1", "1:N", "N:1", "M:N", "1:0", "0:1"}
CONCEPT_ID_RE = re.compile(r"^[a-z0-9][a-z0-9/_-]*$")
FILENAME_ASCII_RE = re.compile(r"^[a-z0-9][a-z0-9._-]*$")
SHA256_RE = re.compile(r"^[0-9a-f]{64}$")
RFC3339_RE = re.compile(
    r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$"
)
RULE_REF_RE = re.compile(r"^/rules/[a-z0-9][a-z0-9._-]*\.md$")
LOCATOR_NO_LEAD_SLASH_RE = re.compile(
    r"^(?:[A-Za-z0-9._-]|%[0-9A-Fa-f]{2})+(?:/(?:[A-Za-z0-9._-]|%[0-9A-Fa-f]{2})+)*$"
)
FOOTNOTE_REF_RE = re.compile(r"\[\^([A-Za-z0-9_-]+)\](?!:)")
MD_LINK_RE = re.compile(r"(?<!!)\[[^\]]+\]\(([^)\s]+)(?:\s+\"[^\"]*\")?\)")


def _parse_scalar(raw: str) -> Any:
    s = raw.strip()
    if not s:
        return ""
    if (s.startswith('"') and s.endswith('"')) or (s.startswith("'") and s.endswith("'")):
        if s.startswith('"'):
            return json.loads(s)
        return s[1:-1].replace("''", "'")
    if s == "true":
        return True
    if s == "false":
        return False
    if s in ("null", "~"):
        return None
    if re.fullmatch(r"-?\d+", s):
        return int(s)
    if re.fullmatch(r"-?\d+\.\d+", s):
        return float(s)
    return s


def _strip_comment(line: str) -> str:
    in_single = False
    in_double = False
    for idx, ch in enumerate(line):
        if ch == "'" and not in_double:
            in_single = not in_single
        elif ch == '"' and not in_single and (idx == 0 or line[idx - 1] != "\\"):
            in_double = not in_double
        elif ch == "#" and not in_single and not in_double:
            if idx == 0 or line[idx - 1].isspace():
                return line[:idx].rstrip()
    return line.rstrip()


def parse_simple_yaml(text: str) -> dict[str, Any]:
    """Parser determinístico para el subconjunto YAML 1.2 usado en frontmatter OKF/ODKN."""
    lines = []
    for raw in text.splitlines():
        cleaned = _strip_comment(raw)
        if cleaned.strip():
            indent = len(cleaned) - len(cleaned.lstrip(" "))
            lines.append((indent, cleaned.lstrip(" ")))

    def parse_block(idx: int, min_indent: int) -> tuple[Any, int]:
        if idx >= len(lines):
            return {}, idx
        indent, content = lines[idx]
        if content.startswith("- "):
            return parse_list(idx, indent)
        return parse_dict(idx, indent)

    def parse_list(idx: int, list_indent: int) -> tuple[list[Any], int]:
        items: list[Any] = []
        while idx < len(lines):
            indent, content = lines[idx]
            if indent < list_indent or not content.startswith("- "):
                break
            if indent > list_indent:
                raise ValueError(f"Indentación inesperada en lista YAML: {content!r}")
            rest = content[2:].strip()
            idx += 1
            if not rest:
                val, idx = parse_block(idx, list_indent + 1)
                items.append(val)
            elif ":" in rest and not (rest.startswith('"') or rest.startswith("'")):
                k, _, v = rest.partition(":")
                item: dict[str, Any] = {}
                key = k.strip()
                v_str = v.strip()
                if v_str:
                    item[key] = _parse_scalar(v_str)
                elif idx < len(lines) and lines[idx][0] > list_indent:
                    item[key], idx = parse_block(idx, list_indent + 1)
                else:
                    item[key] = None
                while idx < len(lines) and lines[idx][0] > list_indent:
                    sub_indent, sub_content = lines[idx]
                    if sub_content.startswith("- "):
                        break
                    sk, sep, sv = sub_content.partition(":")
                    if not sep:
                        raise ValueError(f"Línea YAML inválida en item de lista: {sub_content!r}")
                    idx += 1
                    sv_str = sv.strip()
                    if sv_str:
                        item[sk.strip()] = _parse_scalar(sv_str)
                    elif idx < len(lines) and lines[idx][0] > sub_indent:
                        item[sk.strip()], idx = parse_block(idx, sub_indent + 1)
                    else:
                        item[sk.strip()] = None
                items.append(item)
            else:
                items.append(_parse_scalar(rest))
        return items, idx

    def parse_dict(idx: int, dict_indent: int) -> tuple[dict[str, Any], int]:
        mapping: dict[str, Any] = {}
        while idx < len(lines):
            indent, content = lines[idx]
            if indent < dict_indent:
                break
            if indent > dict_indent:
                raise ValueError(f"Indentación inesperada en objeto YAML: {content!r}")
            if content.startswith("- "):
                break
            k, sep, v = content.partition(":")
            if not sep:
                raise ValueError(f"Línea YAML inválida (sin ':'): {content!r}")
            key = k.strip()
            if key in mapping:
                raise ValueError(f"Clave YAML duplicada: {key!r}")
            idx += 1
            v_str = v.strip()
            if v_str:
                mapping[key] = _parse_scalar(v_str)
            elif idx < len(lines) and lines[idx][0] > dict_indent:
                mapping[key], idx = parse_block(idx, dict_indent + 1)
            else:
                mapping[key] = None
        return mapping, idx

    if not lines:
        return {}
    result, end_idx = parse_dict(0, lines[0][0])
    if end_idx != len(lines):
        raise ValueError(f"Contenido YAML sin consumir desde línea {end_idx}")
    return result


def split_frontmatter(text: str) -> tuple[dict[str, Any] | None, str]:
    if not text.startswith("---\n"):
        return None, text
    end = text.find("\n---\n", 4)
    if end == -1:
        if text.endswith("\n---"):
            end = len(text) - 4
            body = ""
        else:
            raise ValueError("Frontmatter YAML sin cierre '---'")
    else:
        body = text[end + 5 :]
    fm = parse_simple_yaml(text[4:end])
    return fm, body


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def resolve_bundle_path(bundle: Path, rel_with_slash: str) -> Path | None:
    if not rel_with_slash.startswith("/") or ".." in rel_with_slash.split("/"):
        return None
    target = (bundle / rel_with_slash.lstrip("/")).resolve()
    try:
        target.relative_to(bundle.resolve())
    except ValueError:
        return None
    return target


def parse_iso_date(raw: str) -> date:
    return date.fromisoformat(raw[:10])


def validate_crosswalk_csv(
    bundle: Path, csv_path: Path, rel_label: str, errors: list[str]
) -> None:
    with csv_path.open(encoding="utf-8", newline="") as fh:
        reader = csv.DictReader(fh)
        expected_cols = [
            "source_code",
            "target_code",
            "valid_from",
            "valid_to",
            "cardinality",
            "weight",
            "rule_ref",
        ]
        if reader.fieldnames != expected_cols:
            errors.append(
                f"{rel_label}: columnas de crosswalk inválidas {reader.fieldnames!r} (esperadas {expected_cols!r})"
            )
            return

        weight_sums: dict[tuple[str, str], list[float]] = defaultdict(list)
        pair_intervals: dict[tuple[str, str], list[tuple[date, date | None, int]]] = defaultdict(list)

        for row_num, row in enumerate(reader, start=2):
            src = (row["source_code"] or "").strip()
            tgt = (row["target_code"] or "").strip()
            vf_raw = (row["valid_from"] or "").strip()
            vt_raw = (row["valid_to"] or "").strip()
            card = (row["cardinality"] or "").strip()
            w_raw = (row["weight"] or "").strip()
            rule_ref = (row["rule_ref"] or "").strip()

            if card not in VALID_CARDINALITIES:
                errors.append(f"{rel_label}:{row_num}: cardinality inválida {card!r}")
                continue
            if card != "0:1" and not src:
                errors.append(f"{rel_label}:{row_num}: source_code vacío para cardinality {card}")
            if card != "1:0" and not tgt:
                errors.append(f"{rel_label}:{row_num}: target_code vacío para cardinality {card}")

            try:
                vf_dt = parse_iso_date(vf_raw)
            except ValueError:
                errors.append(f"{rel_label}:{row_num}: valid_from inválido {vf_raw!r}")
                continue
            vt_dt: date | None = None
            if vt_raw:
                try:
                    vt_dt = parse_iso_date(vt_raw)
                except ValueError:
                    errors.append(f"{rel_label}:{row_num}: valid_to inválido {vt_raw!r}")
                    continue
                if vt_dt <= vf_dt:
                    errors.append(f"{rel_label}:{row_num}: valid_to <= valid_from")

            pair_intervals[(src, tgt)].append((vf_dt, vt_dt, row_num))

            if card in ("1:N", "M:N"):
                if not w_raw:
                    errors.append(f"{rel_label}:{row_num}: weight obligatorio para cardinality {card}")
                else:
                    try:
                        w = float(w_raw)
                        if not (0.0 < w <= 1.0):
                            errors.append(f"{rel_label}:{row_num}: weight fuera de (0, 1]: {w}")
                        weight_sums[(src, vf_raw)].append(w)
                    except ValueError:
                        errors.append(f"{rel_label}:{row_num}: weight no numérico {w_raw!r}")
            elif w_raw:
                try:
                    w = float(w_raw)
                    if not (0.0 < w <= 1.0):
                        errors.append(f"{rel_label}:{row_num}: weight fuera de (0, 1]: {w}")
                except ValueError:
                    errors.append(f"{rel_label}:{row_num}: weight no numérico {w_raw!r}")

            if rule_ref:
                if not RULE_REF_RE.match(rule_ref):
                    errors.append(f"{rel_label}:{row_num}: rule_ref con formato inválido {rule_ref!r}")
                else:
                    target_rule = resolve_bundle_path(bundle, rule_ref)
                    if not target_rule or not target_rule.is_file():
                        errors.append(f"{rel_label}:{row_num}: rule_ref inexistente {rule_ref!r}")

        for (src, vf_raw), weights in weight_sums.items():
            total = sum(weights)
            if abs(total - 1.0) > 1e-6:
                errors.append(
                    f"{rel_label}: suma de pesos para ({src}, {vf_raw}) = {total:.6f} != 1.0 ± 1e-6"
                )

        for (src, tgt), intervals in pair_intervals.items():
            intervals.sort(key=lambda it: it[0])
            for prev, curr in zip(intervals, intervals[1:]):
                if prev[1] is None or prev[1] > curr[0]:
                    errors.append(
                        f"{rel_label}: intervalos solapados para ({src!r}, {tgt!r}) en filas {prev[2]} y {curr[2]}"
                    )


def validate_bundle(bundle: Path) -> list[str]:
    errors: list[str] = []
    bundle = bundle.resolve()
    if not bundle.is_dir():
        return [f"No existe el directorio del paquete: {bundle}"]

    # 1. Estructura raíz y reglas LF / sin README.md
    if (bundle / "README.md").exists():
        errors.append("knowledge/README.md prohibido dentro del paquete (emite W120 en OKF)")

    gitattr = bundle / ".gitattributes"
    if not gitattr.is_file():
        errors.append("Falta knowledge/.gitattributes")
    elif "eol=lf" not in gitattr.read_text(encoding="utf-8"):
        errors.append("knowledge/.gitattributes debe declarar eol=lf")

    for path in sorted(bundle.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(bundle).as_posix()
        if path.suffix in (".md", ".csv", ".json", ".yaml", ".yml") or path.name == ".gitattributes":
            raw = path.read_bytes()
            if b"\r" in raw:
                errors.append(f"{rel}: contiene CR (CRLF); se requiere LF")
            if raw.startswith(b"\xef\xbb\xbf"):
                errors.append(f"{rel}: contiene BOM UTF-8")
        if not rel.startswith(".odkn/") and path.name != ".gitattributes":
            if not FILENAME_ASCII_RE.match(path.name):
                errors.append(f"{rel}: nombre de archivo debe ser ASCII minúscula")

    # 2. Root index.md
    root_index = bundle / "index.md"
    if not root_index.is_file():
        errors.append("Falta knowledge/index.md")
    else:
        try:
            fm, body = split_frontmatter(root_index.read_text(encoding="utf-8"))
        except ValueError as exc:
            errors.append(f"index.md: {exc}")
            fm, body = None, ""
        if not isinstance(fm, dict):
            errors.append("index.md debe incluir frontmatter YAML válido")
        else:
            if fm.get("okf_version") != "0.3":
                errors.append(f"index.md: okf_version debe ser '0.3', hallado {fm.get('okf_version')!r}")
            for req in ("title", "description", "license"):
                if not fm.get(req):
                    errors.append(f"index.md: falta campo obligatorio {req!r}")
            xodkn = fm.get("x-odkn")
            if not isinstance(xodkn, dict):
                errors.append("index.md: falta sección x-odkn")
            else:
                if xodkn.get("tlp_ceiling") != "TLP:CLEAR":
                    errors.append(f"index.md: x-odkn.tlp_ceiling debe ser 'TLP:CLEAR', hallado {xodkn.get('tlp_ceiling')!r}")
                if not str(xodkn.get("base_uri", "")).startswith("https://"):
                    errors.append("index.md: x-odkn.base_uri debe iniciar con https://")
                tmap = xodkn.get("type_map") or {}
                if tmap.get("Classification") != "data" or tmap.get("Crosswalk") != "data":
                    errors.append("index.md: x-odkn.type_map debe mapear Classification y Crosswalk a 'data'")
        _check_md_links(bundle, root_index, body, errors)

    # 3. log.md (sin frontmatter y fechas en orden cronológico inverso)
    log_md = bundle / "log.md"
    if not log_md.is_file():
        errors.append("Falta knowledge/log.md")
    else:
        log_text = log_md.read_text(encoding="utf-8")
        if log_text.startswith("---\n"):
            errors.append("log.md: NO debe tener frontmatter YAML (E006)")
        dates: list[date] = []
        for line in log_text.splitlines():
            if line.startswith("## "):
                heading = line[3:].strip()
                try:
                    dates.append(date.fromisoformat(heading))
                except ValueError:
                    errors.append(f"log.md: encabezado de fecha inválido {heading!r} (esperado YYYY-MM-DD)")
        if not dates:
            errors.append("log.md: debe contener al menos una entrada '## YYYY-MM-DD'")
        elif dates != sorted(dates, reverse=True):
            errors.append("log.md: las fechas deben estar en orden cronológico inverso (más reciente primero)")

    # 4. Archivos Markdown en subdirectorios
    concept_ids: set[str] = set()
    for md in sorted(bundle.rglob("*.md")):
        rel = md.relative_to(bundle).as_posix()
        if rel in ("index.md", "log.md") or rel.startswith(".odkn/"):
            continue
        text = md.read_text(encoding="utf-8")
        if md.name == "index.md":
            if text.startswith("---\n"):
                errors.append(f"{rel}: index.md de subdirectorio NO debe tener frontmatter (E004)")
            _check_md_links(bundle, md, text, errors)
            continue

        cid = rel[:-3]
        if not CONCEPT_ID_RE.match(cid):
            errors.append(f"{rel}: concept_id inválido {cid!r}")
        concept_ids.add(cid)

        try:
            fm, body = split_frontmatter(text)
        except ValueError as exc:
            errors.append(f"{rel}: {exc}")
            continue
        if not isinstance(fm, dict):
            errors.append(f"{rel}: falta frontmatter YAML")
            continue

        ctype = fm.get("type")
        if ctype not in REQUIRED_TYPES:
            errors.append(f"{rel}: type inválido o ausente {ctype!r}")
        for req in ("title", "description"):
            if not fm.get(req):
                errors.append(f"{rel}: falta campo {req!r}")
        for forbidden_key in ("hidden", "visibility"):
            if forbidden_key in fm:
                errors.append(f"{rel}: bandera prohibida {forbidden_key!r} (ODKN-W013)")

        tags = fm.get("tags")
        if not isinstance(tags, list) or "TLP:CLEAR" not in tags:
            errors.append(f"{rel}: tags debe incluir 'TLP:CLEAR'")
        elif any(t == "TLP:RED" for t in tags):
            errors.append(f"{rel}: TLP:RED prohibido en Git (ODKN-E011)")

        gen = fm.get("generated")
        if not isinstance(gen, dict) or not gen.get("by") or not RFC3339_RE.match(str(gen.get("at", ""))):
            errors.append(f"{rel}: generated.by y generated.at (RFC3339) son obligatorios")

        sources = fm.get("sources") or []
        seen_src_ids: set[str] = set()
        if isinstance(sources, list):
            for s in sources:
                if not isinstance(s, dict) or not s.get("id") or not s.get("resource"):
                    errors.append(f"{rel}: entrada de sources[] incompleta")
                    continue
                sid = str(s["id"])
                if sid in seen_src_ids:
                    errors.append(f"{rel}: sources[].id duplicado {sid!r} (W107)")
                seen_src_ids.add(sid)
                sres = str(s["resource"])
                if sres.startswith("/"):
                    target = resolve_bundle_path(bundle, sres.split("#", 1)[0])
                    if not target or not target.is_file():
                        errors.append(f"{rel}: sources[].resource local inexistente {sres!r}")
                elif not sres.startswith("https://"):
                    errors.append(f"{rel}: sources[].resource debe ser /ruta-local o https:// ({sres!r})")

        for fn_id in set(FOOTNOTE_REF_RE.findall(body)):
            if fn_id not in seen_src_ids:
                errors.append(f"{rel}: nota al pie [^{fn_id}] sin entrada correspondiente en sources[] (W108)")

        res = fm.get("resource")
        if isinstance(res, str) and res.startswith("/"):
            target = resolve_bundle_path(bundle, res.split("#", 1)[0])
            if not target or not target.is_file():
                errors.append(f"{rel}: resource local inexistente {res!r}")

        xodkn = fm.get("x-odkn") or {}
        if isinstance(xodkn, dict):
            if ctype in ("Variable", "Rule") and ("contracts" in xodkn or "lineage" in xodkn):
                errors.append(f"{rel}: {ctype} no debe declarar x-odkn.contracts ni x-odkn.lineage")
            for section in ("metadata", "contracts", "distributions"):
                for item in xodkn.get(section) or []:
                    if not isinstance(item, dict):
                        continue
                    lpath = item.get("path")
                    expected_sha = item.get("sha256")
                    if lpath:
                        target = resolve_bundle_path(bundle, str(lpath))
                        if not target or not target.is_file():
                            errors.append(f"{rel}: x-odkn.{section}[].path inexistente {lpath!r}")
                            continue
                        if not expected_sha or not SHA256_RE.match(str(expected_sha)):
                            errors.append(f"{rel}: x-odkn.{section}[].sha256 inválido para {lpath!r}")
                        else:
                            actual_sha = sha256_file(target)
                            if actual_sha != expected_sha:
                                errors.append(
                                    f"{rel}: SHA-256 no coincide para {lpath!r} (esperado {expected_sha}, actual {actual_sha})"
                                )
                        if ctype == "Crosswalk" and section == "distributions" and target.suffix == ".csv":
                            validate_crosswalk_csv(bundle, target, target.relative_to(bundle).as_posix(), errors)

            for item in xodkn.get("lineage") or []:
                if isinstance(item, dict) and item.get("path"):
                    target = resolve_bundle_path(bundle, str(item["path"]))
                    if not target or not target.is_file():
                        errors.append(f"{rel}: x-odkn.lineage[].path inexistente {item['path']!r}")

            for item in xodkn.get("relations") or []:
                if isinstance(item, dict) and item.get("path"):
                    target = resolve_bundle_path(bundle, str(item["path"]))
                    if not target or not target.is_file():
                        errors.append(f"{rel}: x-odkn.relations[].path inexistente {item['path']!r}")

        if ctype == "Attested Computation":
            if not fm.get("runtime"):
                errors.append(f"{rel}: Attested Computation requiere runtime")
            if "# Computation" not in body:
                errors.append(f"{rel}: Attested Computation requiere encabezado '# Computation'")
            else:
                after = body.split("# Computation", 1)[1]
                fences = re.findall(r"```[a-zA-Z0-9_-]*\n.*?```", after, re.S)
                if len(fences) != 1:
                    errors.append(f"{rel}: '# Computation' debe contener exactamente un bloque de código")

        _check_md_links(bundle, md, body, errors)

    # 5. Sidecars Plane 2 (.odkn/policy, .odkn/access, .odkn/drift)
    odkn_dir = bundle / ".odkn"
    policy_files = sorted((odkn_dir / "policy").rglob("*.policy.json")) if (odkn_dir / "policy").is_dir() else []
    access_files = sorted((odkn_dir / "access").rglob("*.access.json")) if (odkn_dir / "access").is_dir() else []
    drift_files = sorted((odkn_dir / "drift").rglob("*.json")) if (odkn_dir / "drift").is_dir() else []

    if not policy_files:
        errors.append(".odkn/policy: se requiere al menos un archivo *.policy.json")
    for pf in policy_files:
        rel = pf.relative_to(bundle).as_posix()
        data = json.loads(pf.read_text(encoding="utf-8"))
        if data.get("schema_version") != "0.3":
            errors.append(f"{rel}: schema_version debe ser '0.3'")
        if data.get("authoritative") is not False:
            errors.append(f"{rel}: authoritative debe ser false (ODKN-E009)")
        if data.get("access_tier_hint") != "L0":
            errors.append(f"{rel}: access_tier_hint debe ser 'L0' para copia pública TLP:CLEAR")
        cg = data.get("client_guardrails") or {}
        if cg.get("has_personal_data") is not False or cg.get("allow_external_llm_context") is not True:
            errors.append(f"{rel}: client_guardrails inconsistente con TLP:CLEAR (has_personal_data=false, allow_external_llm_context=true)")
        cid = data.get("concept_id")
        if cid not in concept_ids:
            errors.append(f"{rel}: concept_id inexistente {cid!r}")

    if not access_files:
        errors.append(".odkn/access: se requiere al menos un archivo *.access.json")
    for af in access_files:
        rel = af.relative_to(bundle).as_posix()
        data = json.loads(af.read_text(encoding="utf-8"))
        if data.get("schema_version") != "0.3":
            errors.append(f"{rel}: schema_version debe ser '0.3'")
        cid = data.get("concept_id")
        if cid not in concept_ids:
            errors.append(f"{rel}: concept_id inexistente {cid!r}")
        for r in data.get("resources") or []:
            if not isinstance(r.get("max_bytes_hint"), int) or r["max_bytes_hint"] < 1:
                errors.append(f"{rel}: max_bytes_hint debe ser entero >= 1")
            for ref_key in ("distribution_ref", "contract_ref"):
                ref = r.get(ref_key)
                if not isinstance(ref, str) or ref.startswith("/") or not LOCATOR_NO_LEAD_SLASH_RE.match(ref):
                    errors.append(f"{rel}: {ref_key} inválido o con '/' inicial: {ref!r}")
                elif not (bundle / ref).is_file():
                    errors.append(f"{rel}: destino {ref_key} inexistente: {ref!r}")

    if not drift_files:
        errors.append(".odkn/drift: faltan archivos de perfilado generados por odkn profile")
    for df in drift_files:
        rel = df.relative_to(bundle).as_posix()
        data = json.loads(df.read_text(encoding="utf-8"))
        if df.name == "_run.json":
            if data.get("drifted_count") != 0 or data.get("error_count") != 0:
                errors.append(f"{rel}: drifted_count o error_count distinto de 0")
        else:
            if data.get("status") != "ok":
                errors.append(f"{rel}: status != 'ok' ({data.get('status')!r})")
            for dist in data.get("distributions") or []:
                tref = dist.get("target_ref", "")
                tsha = dist.get("target_sha256", "")
                tpath = bundle / tref
                if not tref or not tpath.is_file():
                    errors.append(f"{rel}: target_ref inexistente {tref!r}")
                elif sha256_file(tpath) != tsha:
                    errors.append(f"{rel}: target_sha256 desactualizado para {tref!r}")

    return errors


def _check_md_links(bundle: Path, md_file: Path, body: str, errors: list[str]) -> None:
    # Remove fenced code blocks before checking markdown links
    cleaned = re.sub(r"```.*?```", "", body, flags=re.S)
    rel = md_file.relative_to(bundle).as_posix()
    for target in MD_LINK_RE.findall(cleaned):
        if target.startswith(("https://", "http://", "mailto:", "#")):
            continue
        target_path = target.split("#", 1)[0]
        if not target_path:
            continue
        resolved = (md_file.parent / target_path).resolve()
        try:
            resolved.relative_to(bundle.resolve())
        except ValueError:
            errors.append(f"{rel}: enlace local escapa del paquete: {target!r}")
            continue
        if not resolved.exists():
            errors.append(f"{rel}: enlace Markdown local roto: {target!r}")


def main(argv: list[str]) -> int:
    target = Path(argv[1]) if len(argv) > 1 else Path("knowledge")
    errors = validate_bundle(target)
    if errors:
        for err in errors:
            print(f"ERROR: {err}", file=sys.stderr)
        print(f"Falló la validación ODKN ({len(errors)} errores).", file=sys.stderr)
        return 1
    print(f"OK: paquete ODKN válido en '{target}' (0 errores).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
